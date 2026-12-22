import json
import tempfile
import unittest
import zipfile
from pathlib import Path
from import_pptx import inspect_pptx, changes, write_capture

P="http://schemas.openxmlformats.org/presentationml/2006/main"
A="http://schemas.openxmlformats.org/drawingml/2006/main"
R="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PR="http://schemas.openxmlformats.org/package/2006/relationships"

def fixture(path, text="Trade expanded.", subject="History"):
    with zipfile.ZipFile(path,"w") as z:
        z.writestr("ppt/presentation.xml",f'<p:presentation xmlns:p="{P}" xmlns:r="{R}"><p:sldIdLst><p:sldId id="300" r:id="rId9"/><p:sldId id="256" r:id="rId1"/></p:sldIdLst></p:presentation>')
        z.writestr("ppt/_rels/presentation.xml.rels",f'<Relationships xmlns="{PR}"><Relationship Id="rId1" Type="{R}/slide" Target="slides/slide1.xml"/><Relationship Id="rId9" Type="{R}/slide" Target="slides/slide9.xml"/></Relationships>')
        z.writestr("ppt/slides/slide9.xml",f'<p:sld xmlns:p="{P}" xmlns:a="{A}"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>{subject}</a:t></a:r><a:br/><a:r><a:t>{text}</a:t></a:r></a:p></p:txBody></p:sp><p:pic/></p:spTree></p:cSld></p:sld>')
        z.writestr("ppt/slides/slide1.xml",f'<p:sld xmlns:p="{P}" xmlns:a="{A}"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Explain why.</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>')
        z.writestr("ppt/slides/_rels/slide9.xml.rels",f'<Relationships xmlns="{PR}"><Relationship Id="rId1" Type="{R}/notesSlide" Target="../notesSlides/notesSlide1.xml"/><Relationship Id="rId2" Type="{R}/hyperlink" Target="https://example.org/" TargetMode="External"/></Relationships>')
        z.writestr("ppt/notesSlides/notesSlide1.xml",f'<p:notes xmlns:p="{P}" xmlns:a="{A}"><p:cSld><p:spTree><p:sp><p:nvSpPr><p:nvPr><p:ph type="body"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>Teacher note</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:notes>')

class TestImport(unittest.TestCase):
    def test_roundtrip_and_change(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/"lesson.pptx"
            fixture(path)
            original=path.read_bytes()
            a=inspect_pptx(path,"hist1","HISTORY-KS3","001","restricted")
            self.assertEqual(path.read_bytes(),original)
            self.assertEqual(a,inspect_pptx(path,"hist1","HISTORY-KS3","001","restricted"))
            self.assertEqual([u["unit_id"] for u in a["units"]],["hist1:slide:300","hist1:slide:256"])
            self.assertEqual(a["units"][0]["text_blocks"],["History\nTrade expanded."])
            self.assertEqual(a["units"][0]["speaker_notes"],["Teacher note"])
            self.assertIn("image",a["units"][0]["review_flags"])
            self.assertEqual(a["units"][0]["related_parts"][1]["target"],"https://example.org/")
            self.assertTrue(all(u["role"] is None for u in a["units"]))
            self.assertEqual(a["release_status"],"unpublished")
            dest=Path(tmp)/"capture.json"
            self.assertEqual(write_capture(dest,a),"created")
            self.assertEqual(write_capture(dest,a),"unchanged")
            fixture(path,text="Trade declined.")
            b=inspect_pptx(path,"hist1","HISTORY-KS3","001","restricted")
            self.assertEqual(changes(a,b)["changed"],["hist1:slide:300"])
            self.assertTrue(changes(a,b)["review_required"])
            with self.assertRaises(ValueError):write_capture(dest,b)
            self.assertEqual(json.loads(dest.read_text()),a)
    def test_subject_neutral_and_invalid_id(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/"maths.pptx"
            fixture(path,text="2 + 3 = 5",subject="Mathematics")
            a=inspect_pptx(path,"math1","MATHS-KS3","abc","school")
            self.assertEqual(a["units"][0]["text_blocks"],["Mathematics\n2 + 3 = 5"])
            with self.assertRaises(ValueError):inspect_pptx(path,"../invalid","MATHS-KS3","abc","school")

if __name__=="__main__":
    unittest.main()
