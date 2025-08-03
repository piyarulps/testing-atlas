function createContainers(attribute: string, attributeValues: Array<string>, containerTag = 'div'): void {
  for (const attrValue of attributeValues) {
    $('body').append($(`<${containerTag}>`).attr(`${attribute}`, attrValue));
  }
}

function createSpiedContainer(attribute: string, attributeValue: string, containerTag = 'div'): jasmine.Spy {
  const container = $(`<${containerTag}>`).attr(`${attribute}`, attributeValue);
  $('body').append(container);
  return spyOn(container.get(0), 'appendChild');
}

function matchErrorResponse(actual: any, expected: any): void {
  expect(actual.code).toEqual(expected.code);
  expect(actual.detailedMessage).toEqual(expected.detailedMessage);
  expect(actual.displayMessage).toEqual(expected.displayMessage);
  expect(actual.correlationId).toEqual(expected.correlationId);
}

export { createContainers, createSpiedContainer, matchErrorResponse };
