from openpyxl import Workbook
w=Workbook();s=w.active;s.title="Data";s.append(["x","y","group"]);s.append([1,2,"A"]);s.append([2,5,"A"]);s.append([4,5,"B"]);s.append([5,7,"B"]);t=w.create_sheet("Second");t.append(["x","y"]);t.append([3,5]);w.save("/tmp/nalia-rds.xlsx");t["B2"]="=A2+2";w.save("/tmp/nalia-rds-formula.xlsx")
