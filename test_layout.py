"""Synthetic documents only. Run python -m unittest test_layout."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from docx import Document
import layout


def fixtures(d):
    pdfmetrics.registerFont(UnicodeCIDFont("STSong-Light"))
    c=canvas.Canvas(str(d/"probe.pdf"),pagesize=(600,800))
    def text(y,s,x=60):
        c.setFont("STSong-Light",12)
        c.drawString(x,y,s)
    def grid(base,h1,h2):
        for x in (60,180,300):
            c.line(x,base,x,base+100)
        for y in (base,base+50,base+100):
            c.line(60,y,300,y)
        text(base+78,h1,70)
        text(base+78,"Score",190)
        text(base+33,h2,70)
        text(base+33,"2",190)
    text(740,"Introduction")
    text(680,"An illustrative sample")
    grid(70,"Label","学习参与")
    text(87,"度",70)
    c.showPage()
    grid(620,"Group","Data")
    text(70,"2. Discussion")
    c.showPage()
    text(740,"References")
    text(690,"Example source")
    text(500,"Appendix A")
    text(80,"Figure 2. Example")
    c.showPage()
    text(730,"Supplement")
    c.showPage()
    c.showPage()
    c.save()
    doc=Document()
    doc.add_heading("Introduction",1)
    t=doc.add_table(2,2)
    t.style="Table Grid"
    t.cell(0,0).text="Label"
    t.cell(0,1).text="Score"
    t.cell(1,0).text="学习参与\n度"
    t.cell(1,1).text="2"
    doc.add_page_break()
    doc.add_heading("References",1)
    doc.add_paragraph("An example")
    doc.add_page_break()
    doc.add_heading("Appendix A",1)
    doc.add_paragraph("An appendix")
    doc.save(d/"probe.docx")


class Layout(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp=TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        d=Path(tmp.name)
        fixtures(d)
        cls.doc=d/"probe.docx"
        cls.pdf=d/"probe.pdf"
        cls.result=layout.inspect(cls.pdf)
    def test_pagination(self):
        self.assertEqual(self.result["pages"],5)
        self.assertEqual(self.result["sections"]["main"]["pages"],[1,2])
        self.assertEqual(self.result["sections"]["appendix"]["pages"],[3,4])
        self.assertEqual(self.result["shared"],[3])
        self.assertEqual(self.result["unreadable"],[5])
    def test_detections(self):
        codes={(r["page"],r["code"]) for r in self.result["findings"]}
        self.assertFalse({(1,"single_tail"),(1,"row_split"),(2,"repeat_header"),(2,"orphan_heading"),(3,"caption"),(4,"space"),(5,"no_text")}-codes)
    def test_word(self):
        r=layout.audit(self.doc,limit=1)
        self.assertIsNone(r["page_limit"]["excess"])
        self.assertEqual([(x["table"],x["row"],x["column"]) for x in r["source"]["findings"] if x["code"]=="single_tail"],[(1,2,1)])
    def test_limit(self):
        self.assertIsNone(layout.audit(self.pdf)["page_limit"])
        self.assertEqual(layout.audit(self.pdf,limit=5)["page_limit"]["excess"],0)
        self.assertEqual(layout.audit(self.doc,merged=self.pdf,limit=3,target="merged")["page_limit"]["excess"],2)
        self.assertIsNone(layout.audit(self.pdf,limit=3,target="merged")["page_limit"]["excess"])
    def test_stacked(self):
        self.assertTrue(layout.stacked(list("学习投入")))
        self.assertFalse(layout.stacked(["学习","投入"]))
        self.assertFalse(layout.stacked(["1","2","3"]))
    def test_false_alarms(self):
        for lines in [["男"],["组别","2"],["地区","A"],["甲","乙"]]:
            self.assertFalse(layout.single(lines))
        for s in ["Appendix A shows the results.","References to Figure 1","附录中展示了数据"]:
            self.assertIsNone(layout.section(s))
    def test_bad_file(self):
        bad=self.doc.with_name("bad.docx")
        with ZipFile(bad,"w") as z:
            z.writestr("word/document.xml",'<!DOCTYPE x><x/>')
        with self.assertRaises(ValueError):
            layout.inspect(bad)
        with self.assertRaises(ValueError):
            layout.audit(self.pdf,pdf=self.pdf)

class Quiet(unittest.TestCase):
    def test_defaults(self):
        with TemporaryDirectory() as d:
            f=Path(d)/"simple.docx"
            doc=Document()
            doc.add_table(rows=3,cols=2)
            doc.save(f)
            self.assertEqual(layout.audit(f)["source"]["findings"],[])
            info=layout.audit(f,settings=True)["source"]
            self.assertEqual(info["findings"],[])
            self.assertEqual({i["level"] for i in info["settings"]},{"info"})
            self.assertEqual(len(info["settings"]),2)
    def test_last(self):
        with TemporaryDirectory() as d:
            f=Path(d)/"short.pdf"
            c=canvas.Canvas(str(f))
            for i in range(2):
                c.drawString(80,770,"Short text")
                c.showPage()
            c.save()
            rows=layout.audit(f,limit=1)["source"]["findings"]
            self.assertEqual([(i["page"],i["level"]) for i in rows if i["code"]=="space"],[(1,"review")])
            self.assertEqual(rows[-1]["level"],"confirmed")
