import { Button } from "@/components/ui/button";
import { Leaf, ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-agriculture.jpg";

export const Hero = () => {
  return (
    <section className="relative min-h-[85vh] flex items-center overflow-hidden">
      {/* Background with overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Modern Thai agriculture with technology"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/60" />
      </div>

      {/* Content */}
      <div className="container relative z-10 py-16">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 mb-5 px-3 py-1.5 bg-primary/10 rounded-md border border-primary/20">
            <Leaf className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">แพลตฟอร์มเกษตรครบวงจร</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold mb-5 leading-tight tracking-tight">
            <span className="text-foreground">รอบรู้ด้านเกษตร</span>
            <br />
            <span className="text-primary">อยู่ในมือคุณ</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed max-w-xl">
            ติดตามสภาพอากาศ ราคาผลผลิต และข้อมูลเกษตรสำคัญ ได้ทุกที่ทุกเวลา สำหรับเกษตรกรยุคใหม่
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button size="lg" className="text-base px-6 py-5 hover:bg-primary/90 transition-colors group">
              เริ่มใช้งานฟรี
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
            <Button size="lg" variant="outline" className="text-base px-6 py-5 bg-background/60 backdrop-blur-sm hover:bg-background/80 transition-colors">
              เรียนรู้เพิ่มเติม
            </Button>
          </div>
        </div>
      </div>

      {/* Subtle gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent z-10" />
    </section>
  );
};
