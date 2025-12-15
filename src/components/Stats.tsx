export const Stats = () => {
  const stats = [
    { number: "10,000+", label: "เกษตรกรใช้งาน" },
    { number: "5", label: "ฟีเจอร์หลัก" },
    { number: "24/7", label: "พร้อมให้บริการ" },
    { number: "100%", label: "ใช้งานฟรี" }
  ];

  return (
    <section className="py-16 bg-primary">
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center text-primary-foreground">
              <div className="text-3xl md:text-4xl font-semibold mb-1 tabular-nums">
                {stat.number}
              </div>
              <div className="text-sm md:text-base opacity-90">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
