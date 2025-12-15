import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export const CTA = () => {
  return (
    <section className="py-20 bg-secondary/40">
      <div className="container">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4 text-foreground">
            พร้อมเริ่มต้นใช้งานแล้วหรือยัง?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
            เข้าถึงข้อมูลเกษตรครบวงจร ฟรี ไม่มีค่าใช้จ่าย
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="text-base px-8 py-5 hover:bg-primary/90 transition-colors group"
            >
              เริ่มใช้งานเลย
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-base px-8 py-5 hover:bg-secondary transition-colors"
            >
              ดูวิธีใช้งาน
            </Button>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            ไม่ต้องสมัครสมาชิก • ใช้งานฟรีทันที • ข้อมูลอัปเดตตลอดเวลา
          </p>
        </div>
      </div>
    </section>
  );
};
