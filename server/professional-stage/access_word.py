"""Private DOCX export, standard-library only. Synthetic staging credentials."""
import io, zipfile
from xml.sax.saxutils import escape

def access_word(admin_token,origin,rows):
    paragraphs=[]
    def p(value,bold=False,size=22):
        value=escape(str(value))
        paragraphs.append('<w:p><w:pPr><w:spacing w:after="100"/></w:pPr><w:r><w:rPr>'+('<w:b/>' if bold else '')+'<w:sz w:val="'+str(size)+'"/></w:rPr><w:t xml:space="preserve">'+value+'</w:t></w:r></w:p>')
    p("NALIA | Registrul privat al accesului standard",True,30)
    p("CONFIDENȚIAL — exclusiv cercetătorului. Numai date sintetice.",True)
    p("Acces cercetător",True,26)
    p(origin+"/stage/admin")
    p("Cheie privată: "+admin_token)
    p("Păstrați cheia administrativă separată de linkurile distribuite.")
    for row in rows:
        p(row["domain"],True,26)
        for role,title in [("participant","Respondenți"),("expert","Specialiști")]:
            r=row[role]
            p(title+" — "+("activ la export" if r["active"] else "necesită activarea lotului"),True)
            p("Cod standard: "+r["code"])
            p(r["url"],False,18)
    p("Linkurile rămân constante cât timp configurația privată rămâne neschimbată. Fiecare sesiune primește automat o credențială individuală, valabilă 24 h.")
    p("Respondenți: lot deschis. Specialiști: lot închis, profil agregat autorizat. Accesul comun nu dovedește identitatea sau unicitatea persoanei. Nu distribuiți acest registru.")
    doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+''.join(paragraphs)+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/></w:sectPr></w:body></w:document>'
    out=io.BytesIO()
    with zipfile.ZipFile(out,"w",compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml",'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
        z.writestr("_rels/.rels",'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
        z.writestr("word/document.xml",doc)
    return out.getvalue()
