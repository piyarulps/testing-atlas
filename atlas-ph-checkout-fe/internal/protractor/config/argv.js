exports.argv = (function() {
    const argObj = {};
    let flag = '';
  
    process.argv.forEach(el => {
      if (/^--/.test(el)) {
        flag = el.slice(2);
        argObj[flag] = [];
      }
      if (flag && `--${flag}` !== el) {
  
        // Convert to primitive type
        if (el === (+el).toString()) {
          el = +el;
        } else if (el === 'true') {
          el = true;
        } else if (el === 'false') {
          el = false;
        }
  
        argObj[flag].push(el);
      }
    });
  
    // Flatten values
    for (const a in argObj) {
      if (argObj.hasOwnProperty(a)) {
        switch (argObj[a].length) {
          case 0:
            // if arg is present but has no values, assume true as default value
            argObj[a] = true;
            break;
          case 1:
          // if arg name is in singular form (not ending with s) flatten the array
            if (! /s$/.test(a)) {
              argObj[a] = argObj[a][0];
            }
            break;
          default:
            break;
        }
      }
    }
  
    return argObj;
  })();