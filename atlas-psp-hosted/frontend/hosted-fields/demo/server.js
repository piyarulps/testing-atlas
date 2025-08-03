var http = require('http');
var url = require('url');
var fs = require('fs');
var util = require("util");
var path = require("path");

http.createServer(function(req, res) {
	var u = url.parse(req.url, true);
	
	var uri = url.parse(req.url).pathname;

	// Return static token
	if (uri == "/customervault/v1/singleusetokens") {
		var content = {paymentToken: "ASDFJ1109K0ANN9823K2"};
		res.writeHead(200, {'Content-Type' : "application/json"});
		res.end(JSON.stringify(content), 'utf-8');
	} else {
		var filePath = path.join(process.cwd(), uri);
		fs.exists(filePath, function(exists) {
			if (exists) {
				fs.readFile(filePath, function(error, content) {
					if (error) {
						res.writeHead(500);
						res.end();
					} else {
						var contentType = "text/plain";
						if (endsWith(filePath, ".html")) {
							contentType = "text/html";
						} else if (endsWith(filePath, ".css")) {
							contentType = "text/css";
						} else if (endsWith(filePath, ".js")) {
							contentType = "text/javascript";
						}
						
						res.writeHead(200, {'Content-Type' : contentType});
						res.end(content, 'utf-8');
					}
				});
			} else {
				res.writeHead(404);
				res.end();
			}
		});
	}
}).listen(8080, '0.0.0.0');
util.log("[INFO] Server running at http://0.0.0.0:8080/");

function endsWith(str, suffix) {
    return str.indexOf(suffix, str.length - suffix.length) !== -1;
}