import XMLBuilder from "../src/fxb.js";

// Behaviour is described in docs/StopNodes.md

const RAW = "a < b & c";

function build(input, options) {
    return new XMLBuilder({ ignoreAttributes: false, stopNodes: ["root.stop"], ...options }).build(input);
}

// preserveOrder: false. `content` is the value of the stop node.
const plain = (content, options) => build({ root: { stop: content } }, options);

// preserveOrder: true. `content` is the child array of the stop node.
const ordered = (content, options) =>
    build([{ root: [{ stop: content }] }], { preserveOrder: true, ...options });

const text = (value) => [{ "#text": value }];
const wrap = (inner) => `<root><stop>${inner}</stop></root>`;

describe("stopNodes: nested nodes", function () {

    describe("preserveOrder: false", function () {

        describe("with text property", function () {

            it("should write a child's #text raw", function () {
                expect(plain({ b: { "#text": RAW } })).toEqual(wrap(`<b>${RAW}</b>`));
            });

            it("should keep a child's attributes", function () {
                expect(plain({ b: { "#text": RAW, "@_id": "1" } })).toEqual(wrap(`<b id="1">${RAW}</b>`));
            });

            it("should keep #text raw several levels down", function () {
                expect(plain({ b: { c: { d: { "#text": RAW } } } })).toEqual(wrap(`<b><c><d>${RAW}</d></c></b>`));
            });

            it("should write every item of a repeated child", function () {
                expect(plain({ b: [{ "#text": "<1>" }, { "#text": "<2>", "@_id": "2" }] }))
                    .toEqual(wrap('<b><1></b><b id="2"><2></b>'));
            });

            it("should self-close a child with empty #text", function () {
                expect(plain({ b: { "#text": "", "@_id": "1" } })).toEqual(wrap('<b id="1"/>'));
            });

            it("should honour a custom textNodeName", function () {
                expect(plain({ b: { _t: RAW } }, { textNodeName: "_t" })).toEqual(wrap(`<b>${RAW}</b>`));
            });
        });

        describe("without text property", function () {

            it("should write a primitive child raw", function () {
                expect(plain({ b: RAW })).toEqual(wrap(`<b>${RAW}</b>`));
            });

            it("should write primitives several levels down raw", function () {
                expect(plain({ b: { c: { d: RAW } } })).toEqual(wrap(`<b><c><d>${RAW}</d></c></b>`));
            });

            it("should keep attributes at every level", function () {
                expect(plain({ "@_a": "1", b: { "@_b": "2", c: { "@_c": "3" } } }))
                    .toEqual('<root><stop a="1"><b b="2"><c c="3"/></b></stop></root>');
            });

            it("should write numbers and booleans", function () {
                expect(plain({ b: 0, c: false })).toEqual(wrap("<b>0</b><c>false</c>"));
            });

            it("should write string and number array items", function () {
                expect(plain({ b: ["<1>", 2] })).toEqual(wrap("<b><1></b><b>2</b>"));
            });

            it("should write arrays of objects", function () {
                expect(plain({ b: [{ c: 1 }, { c: 2 }] })).toEqual(wrap("<b><c>1</c></b><b><c>2</c></b>"));
            });

            it("should self-close an empty object child", function () {
                expect(plain({ b: {} })).toEqual(wrap("<b/>"));
            });

            it("should write an open and close tag for an empty string child", function () {
                expect(plain({ b: "" })).toEqual(wrap("<b></b>"));
            });
        });
    });

    describe("preserveOrder: true", function () {

        describe("with text property", function () {

            it("should write a child's #text raw", function () {
                expect(ordered([{ b: text(RAW) }])).toEqual(wrap(`<b>${RAW}</b>`));
            });

            it("should keep a child's attributes", function () {
                expect(ordered([{ b: text(RAW), ":@": { "@_id": "1" } }])).toEqual(wrap(`<b id="1">${RAW}</b>`));
            });

            it("should keep #text raw several levels down", function () {
                expect(ordered([{ b: [{ c: [{ d: text(RAW) }] }] }])).toEqual(wrap(`<b><c><d>${RAW}</d></c></b>`));
            });

            it("should keep text and children in their given order", function () {
                expect(ordered([{ "#text": "<head>" }, { b: text("kid") }, { "#text": "<tail>" }]))
                    .toEqual(wrap("<head><b>kid</b><tail>"));
            });

            it("should write every repeated child", function () {
                expect(ordered([{ b: text("<1>") }, { b: text("<2>") }])).toEqual(wrap("<b><1></b><b><2></b>"));
            });

            it("should self-close a child with empty #text", function () {
                expect(ordered([{ b: text(""), ":@": { "@_id": "1" } }])).toEqual(wrap('<b id="1"/>'));
            });

            it("should honour a custom textNodeName", function () {
                expect(ordered([{ b: [{ _t: RAW }] }], { textNodeName: "_t" })).toEqual(wrap(`<b>${RAW}</b>`));
            });
        });

        describe("without text property", function () {

            it("should write a child given as a plain string raw", function () {
                expect(ordered([{ b: RAW }])).toEqual(wrap(`<b>${RAW}</b>`));
            });

            it("should write a plain string several levels down raw", function () {
                expect(ordered([{ b: [{ c: [{ d: RAW }] }] }])).toEqual(wrap(`<b><c><d>${RAW}</d></c></b>`));
            });

            it("should self-close an empty child", function () {
                expect(ordered([{ b: [] }])).toEqual(wrap("<b/>"));
            });

            it("should self-close a child given as an empty string", function () {
                expect(ordered([{ b: "" }])).toEqual(wrap("<b/>"));
            });

            it("should keep attributes at every level", function () {
                const input = [{ b: [{ c: [], ":@": { "@_c": "3" } }], ":@": { "@_b": "2" } }];
                expect(ordered(input)).toEqual(wrap('<b b="2"><c c="3"/></b>'));
            });
        });
    });

    describe("options, in both modes", function () {

        it("should not run tagValueProcessor or attributeValueProcessor inside a stop node", function () {
            const options = {
                tagValueProcessor: () => "changed",
                attributeValueProcessor: () => "changed",
            };
            const expected = wrap('<b id="1">v</b>');
            expect(plain({ b: { "#text": "v", "@_id": "1" } }, options)).toEqual(expected);
            expect(ordered([{ b: text("v"), ":@": { "@_id": "1" } }], options)).toEqual(expected);
        });

        it("should still escape quotes in nested attribute values", function () {
            const expected = wrap('<b q="&quot;&apos;<&">v</b>');
            expect(plain({ b: { "#text": "v", "@_q": "\"'<&" } })).toEqual(expected);
            expect(ordered([{ b: text("v"), ":@": { "@_q": "\"'<&" } }])).toEqual(expected);
        });

        it("should not apply suppressEmptyNode to nested nodes", function () {
            const options = { suppressEmptyNode: true };
            expect(plain({ b: "" }, options)).toEqual(wrap("<b></b>"));
            expect(ordered([{ b: text("") }], options)).toEqual(wrap("<b/>"));
        });

        it("should apply a stop node that is itself nested deeper", function () {
            const options = { stopNodes: ["root.stop.b"] };
            const expected = wrap(`<b><c>${RAW}</c></b><d>a &lt; b &amp; c</d>`);
            expect(plain({ b: { c: RAW }, d: RAW }, options)).toEqual(expected);
            expect(ordered([{ b: [{ c: text(RAW) }] }, { d: text(RAW) }], options)).toEqual(expected);
        });
    });

    describe("expected behaviour for special input", function () {

        it("should drop undefined keys and text", function () {
            expect(plain({ b: undefined, c: "1" })).toEqual(wrap("<c>1</c>"));
            expect(plain({ b: { "#text": undefined, c: "1" } })).toEqual(wrap("<b><c>1</c></b>"));
            expect(plain({ b: { c: undefined } })).toEqual(wrap("<b/>"));
            expect(ordered([{ b: text(undefined) }])).toEqual(wrap("<b/>"));
        });

        it("should write a null child as a self-closing tag", function () {
            expect(plain({ b: null })).toEqual(wrap("<b/>"));
            expect(plain({ b: { c: null } })).toEqual(wrap("<b><c/></b>"));
            expect(ordered([{ b: null }])).toEqual(wrap("<b/>"));
        });

        it("should write null text as empty", function () {
            expect(plain({ b: { "#text": null } })).toEqual(wrap("<b/>"));
            expect(ordered([{ b: text(null) }])).toEqual(wrap("<b/>"));
            expect(ordered(text(null))).toEqual(wrap(""));
        });

        it("preserveOrder false: should treat cdata and comment keys as ordinary tags", function () {
            const options = { cdataPropName: "__cdata", commentPropName: "__comment" };
            expect(plain({ __cdata: "d", __comment: "n" }, options))
                .toEqual(wrap("<__cdata>d</__cdata><__comment>n</__comment>"));
        });

        it("preserveOrder true: should write only the text of cdata and comments", function () {
            const options = { cdataPropName: "__cdata", commentPropName: "__comment" };
            expect(ordered([{ __cdata: text("d") }, { __comment: text("n") }], options)).toEqual(wrap("dn"));
        });

        it("preserveOrder false: should treat attribute keys as tags when ignoreAttributes is true", function () {
            expect(plain({ "@_id": 1 }, { ignoreAttributes: true })).toEqual(wrap("<@_id>1</@_id>"));
        });
    });

    // These record what the builder does today. Some of it is probably unwanted.
    // Update the expectation and docs/StopNodes.md together when changing any of them.
    describe("current limitations", function () {

        it("preserveOrder false: #text drops all sibling child nodes", function () {
            expect(plain({ "#text": "raw", b: "kid" })).toEqual(wrap("raw"));
            expect(plain({ b: { "#text": "raw", c: "kid" } })).toEqual(wrap("<b>raw</b>"));
        });

        it("preserveOrder false: boolean and null array items are dropped", function () {
            expect(plain({ b: [true, null, 1] })).toEqual(wrap("<b>1</b>"));
        });

        it("preserveOrder true: processing instructions are skipped", function () {
            expect(ordered([{ "?pi": text("") }, { b: text("v") }])).toEqual(wrap("<b>v</b>"));
        });

    });
});
