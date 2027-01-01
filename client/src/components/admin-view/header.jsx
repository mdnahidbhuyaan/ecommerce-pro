import { AlignJustify, LogOut } from "lucide-react";
import { Button } from "../ui/button";
import { logoutUser } from "@/store/auth-slice";
import { useDispatch } from "react-redux";

function AdminHeader({setOpen}) {
    const dispatch = useDispatch();

    function handleLogout() {
      dispatch(logoutUser());
    }
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-background border-b">
      <Button onClick={() => setOpen(true)} className="lg:hidden sm:block">
        <AlignJustify />
        <span className="sr-only">Toggle Menu</span>
      </Button>
      <div className="flex flex-1 justify-end">
  
        <Button
          onClick={handleLogout}
          className="group inline-flex h-12 items-center gap-2 rounded-sm !bg-gradient-to-r !from-blue-600 !to-indigo-600 px-6 text-sm font-bold !text-white shadow-lg shadow-blue-600/30 transition-all duration-300 hover:-translate-y-0.5 hover:!from-blue-700 hover:!to-indigo-700 hover:shadow-xl active:translate-y-0"
        >
          <LogOut
            size={19}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />
          Logout
        </Button>
   
      </div>
    </header>
  );
}

export default AdminHeader;
