import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import weatherIcon from "@/assets/weather-icon.svg";
import mapIcon from "@/assets/map-icon.svg";
import priceIcon from "@/assets/price-icon.svg";
import productIcon from "@/assets/product-icon.svg";
import aiIcon from "@/assets/ai-icon.svg";

const features = [
  {
    icon: weatherIcon,
    title: "สภาพอากาศ",
    titleEn: "Weather Forecast",
    description: "ติดตามสภาพอากาศและพยากรณ์อากาศ 7 วันล่วงหน้า ตามพื้นที่เพาะปลูกของคุณ",
    link: "/weather"
  },
  {
    icon: mapIcon,
    title: "พื้นที่ปลูก",
    titleEn: "Planting Areas",
    description: "ข้อมูลภาพรวมพื้นที่เพาะปลูกพืชเศรษฐกิจทั่วประเทศ แยกตามภูมิภาคและสถานะ",
    link: "/planting-areas"
  },
  {
    icon: priceIcon,
    title: "ราคาผลผลิต",
    titleEn: "Product Prices",
    description: "ราคาซื้อขายผลผลิตทางการเกษตรอัปเดตรายวัน ช่วยในการตัดสินใจด้านการค้า",
    link: "/prices"
  },
  {
    icon: productIcon,
    title: "ผลิตภัณฑ์กำจัดศัตรูพืช",
    titleEn: "Pest Control Products",
    description: "ข้อมูลผลิตภัณฑ์ ICP Ladda พร้อมรายละเอียดและวิธีการใช้งานที่เหมาะสม",
    link: "/products"
  },
  {
    icon: aiIcon,
    title: "AI ผู้ช่วยเกษตร",
    titleEn: "AI Agricultural Assistant",
    description: "ปรึกษา AI ที่ฉลาดด้านการเกษตร ตอบคำถามและให้คำแนะนำด้านการเพาะปลูก",
    link: "/ai-chat"
  }
];

export const Features = () => {
  return (
    <section className="py-20 bg-secondary/30">
      <div className="container">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-semibold mb-3 text-foreground">
            ครบทุกฟีเจอร์ที่เกษตรกรต้องการ
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            รวมข้อมูลวิชาการเกษตรที่จำเป็น 5 ด้านหลัก ไว้ในที่เดียว
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Link key={index} to={feature.link}>
              <Card
                className="p-6 bg-card border border-border/60 hover:border-primary/30 hover:shadow-md transition-all duration-200 group h-full"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 p-3 mb-5 group-hover:bg-primary/15 transition-colors duration-200">
                  <img
                    src={feature.icon}
                    alt={feature.title}
                    className="w-full h-full object-contain"
                  />
                </div>

                <h3 className="text-xl font-semibold mb-1 text-foreground group-hover:text-primary transition-colors duration-200">
                  {feature.title}
                </h3>
                <p className="text-xs text-primary/70 font-medium mb-3 uppercase tracking-wide">
                  {feature.titleEn}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
