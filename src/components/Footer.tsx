import { Leaf } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="border-t border-border bg-secondary/30">
      <div className="container py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Leaf className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Kaset Hub</h1>
                <p className="text-xs text-muted-foreground">เกษตรฮับ</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
              แพลตฟอร์มดิจิทัลครบวงจรสำหรับเกษตรกรยุคใหม่ 
              รวมข้อมูลวิชาการเกษตรที่จำเป็นไว้ในที่เดียว
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground">เมนูหลัก</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">หน้าแรก</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">ฟีเจอร์</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">เกี่ยวกับเรา</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">ติดต่อเรา</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground">ติดตาม</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Facebook</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Line</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">YouTube</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Twitter</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>&copy; 2024 Kaset Hub. สงวนลิขสิทธิ์.</p>
        </div>
      </div>
    </footer>
  );
};
