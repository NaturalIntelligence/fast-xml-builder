"use strict";

import XMLBuilder from "../src/fxb.js";

describe("XMLBuilder: CDATA and comments with oneListGroup", function () {
    const options = { oneListGroup: true, cdataPropName: "#cdata", commentPropName: "#comment" };

    it("should build every CDATA section and comment of a list", function () {
        const builder = new XMLBuilder(options);
        expect(builder.build({ a: { "#cdata": ["x", "<y>"], "#comment": ["c1", "c2"], b: 1 } }))
            .toBe("<a><![CDATA[x]]><![CDATA[<y>]]><!--c1--><!--c2--><b>1</b></a>");
    });

    it("should still group tags", function () {
        const builder = new XMLBuilder(options);
        expect(builder.build({ a: [{ b: 1 }, { b: 2, "#cdata": ["x", "y"] }] }))
            .toBe("<a><b>1</b><b>2</b><![CDATA[x]]><![CDATA[y]]></a>");
    });
});
