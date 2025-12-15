import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, Menu, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export const Header = () => {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "ออกจากระบบสำเร็จ",
      description: "แล้วพบกันใหม่!",
    });
    navigate("/");
  };

  const menuItems = [
    { label: "หน้าแรก", path: "/" },
    { label: "สภาพอากาศ", path: "/weather" },
    { label: "พื้นที่เพาะปลูก", path: "/planting-areas" },
    { label: "ราคาผลผลิต", path: "/prices" },
    { label: "ผลิตภัณฑ์", path: "/products" },
    { label: "AI Chat", path: "/ai-chat" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Leaf className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Kaset Hub</h1>
            <p className="text-xs text-muted-foreground">เกษตรฮับ</p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {user ? (
            <>
              <Button variant="ghost" size="sm">
                <User className="w-4 h-4 mr-2" />
                {user.email?.split("@")[0]}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                ออกจากระบบ
              </Button>
            </>
          ) : null /* ซ่อนปุ่มเข้าสู่ระบบไว้ก่อน
            <Button size="sm" asChild className="shadow-sm hover:shadow-md transition-shadow">
              <Link to="/auth">เข้าสู่ระบบ</Link>
            </Button>
          */}
        </div>

        <div className="flex lg:hidden items-center gap-2">
          {user ? (
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
            </Button>
          ) : null /* ซ่อนปุ่มเข้าสู่ระบบไว้ก่อน
            <Button size="sm" asChild>
              <Link to="/auth">เข้าสู่ระบบ</Link>
            </Button>
          */}
          
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <nav className="flex flex-col gap-4 mt-8">
                {menuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setOpen(false)}
                    className="text-lg font-medium text-muted-foreground hover:text-primary transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
