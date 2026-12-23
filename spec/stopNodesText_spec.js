"use strict";

import XMLBuilder from "../src/fxb.js";

describe("XMLBuilder: non-string text in stop nodes", function () {
    const options = { ignoreAttributes: false, stopNodes: ["a"] };

    it("should build number, boolean and null text", function () {
        const builder = new XMLBuilder(options);
        expect(builder.build({ a: { "@_x": 1, "#text": 5 } })).toBe('<a x="1">5</a>');
        expect(builder.build({ a: { "#text": 0 } })).toBe("<a>0</a>");
        expect(builder.build({ a: { "#text": -0 } })).toBe("<a>-0</a>");
        expect(builder.build({ a: { "@_x": 1, "#text": false } })).toBe('<a x="1">false</a>');
        expect(builder.build({ a: { "@_x": 1, "#text": null } })).toBe('<a x="1"></a>');
    });

    it("should build nested and repeated nodes", function () {
        const builder = new XMLBuilder(options);
        expect(builder.build({ a: { b: { "@_x": 1, "#text": 5 }, c: { "#text": "" } } })).toBe('<a><b x="1">5</b><c/></a>');
        expect(builder.build({ a: [{ "#text": 1 }, { "#text": "<b>" }] })).toBe("<a>1</a><a><b></a>");
    });
});
