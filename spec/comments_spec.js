import { XMLParser } from "fast-xml-parser";
import XMLBuilder from "../src/fxb.js";

describe("Comments", function () {

  it("should parse comment and build them back", function () {
    const XMLdata = `
    <!--Students grades are uploaded by months-->
    <class_list>
       <student>
         <!--Student details-->
         <!--A second comment-->
         <!-- A third comment -->
         <name>Tanmay</name>
         <!-->> ISO DICTIONARY TYPES <<-->
         <grade>A</grade>
       </student>
    </class_list>`;

    const jsonObj = [
      {
        "#comment": [
          {
            "#text": "Students grades are uploaded by months"
          }
        ]
      },
      {
        "class_list": [
          {
            "student": [
              {
                "#comment": [
                  {
                    "#text": "Student details"
                  }
                ]
              },
              {
                "#comment": [
                  {
                    "#text": "A second comment"
                  }
                ]
              },
              {
                "#comment": [
                  {
                    "#text": " A third comment "
                  }
                ]
              },
              {
                "name": [
                  {
                    "#text": "Tanmay"
                  }
                ]
              },
              {
                "#comment": [
                  {
                    "#text": ">> ISO DICTIONARY TYPES <<"
                  }
                ]
              },
              {
                "grade": [
                  {
                    "#text": "A"
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
    const options = {
      ignoreAttributes: false,
      format: true,
      commentPropName: "#comment",
      preserveOrder: true
    };

    const builder = new XMLBuilder(options);
    const output = builder.build(jsonObj);
    //   console.log(output);
    expect(output.replace(/\s+/g, "")).toEqual(XMLdata.replace(/\s+/g, ""));
  });

  it("should build XML with Comments without parseOrder", function () {
    const input = {
      "any_name": {
        "person": {
          "phone": [
            122233344550,
            122233344551,
            ""
          ],
          "name": [
            `<some>Jack</some>Jack`,
            `<some>Mohan</some>`
          ],
          "blank": "",
          "another": {
            "phone": "1245789",
          }
        }
      }
    };
    const expected = `
  <any_name>
    <person>
      <!--122233344550-->
      <!--122233344551-->
      <!---->
      <name><some>Jack</some>Jack</name>
      <name><some>Mohan</some></name>
      <blank></blank>
      <another>
        <!--1245789-->
      </another>
    </person>
  </any_name>`;

    const options = {
      processEntities: false,
      format: true,
      ignoreAttributes: false,
      commentPropName: "phone"
    };

    const builder = new XMLBuilder(options);
    const xmlOutput = builder.build(input);
    // console.log(xmlOutput);
    expect(xmlOutput.replace(/\s+/g, "")).toEqual(expected.replace(/\s+/g, ""));
  });

  it("should not emit an HTML abrupt-closing comment when the value starts with '>'", function () {
    const builder = new XMLBuilder({ commentPropName: "#comment" });
    const result = builder.build({ page: { "#comment": "><x>" } });
    expect(result).not.toContain("<!-->");
    expect(result).toEqual("<page><!-- ><x>--></page>");
  });

  it("should not emit an HTML abrupt-closing comment when the value starts with '->'", function () {
    const builder = new XMLBuilder({ commentPropName: "#comment" });
    const result = builder.build({ page: { "#comment": "-><x>" } });
    expect(result).not.toContain("<!--->");
    expect(result).toEqual("<page><!-- -><x>--></page>");
  });

  it("should still neutralize a leading '-->' and leave plain comments unchanged", function () {
    const builder = new XMLBuilder({ commentPropName: "#comment" });
    expect(builder.build({ page: { "#comment": "-->x" } })).not.toContain("-->x");
    expect(builder.build({ page: { "#comment": "plain" } })).toEqual("<page><!--plain--></page>");
  });

});

