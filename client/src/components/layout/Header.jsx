import { Plane, Plus, User } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import LoginDialog from "@/features/auth/components/LoginDialog";
import { useEffect, useState } from "react";
import { onIdTokenChanged, signOut } from "firebase/auth";
import { auth } from "@/services/firebaseConfig";
import { getUserProfile } from "@/services/authApi";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [user, setUser] = useState(null);
  useEffect(
    () =>
      onIdTokenChanged(auth, (firebaseUser) => {
        const profile = firebaseUser?.emailVerified
          ? getUserProfile(firebaseUser)
          : null;
        if (profile) localStorage.setItem("user", JSON.stringify(profile));
        else localStorage.removeItem("user");
        setUser(profile);
      }),
    [],
  );
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flexBetween absolute top-0 left-0 right-0 w-full z-50 ">
      {/* Logo */}
      <Link to={"/"} className="flex items-center gap-x-2 cursor-pointer">
        <div className="bg-destructive p-1.5 rounded-lg">
          <Plane className="w-6 h-6 text-white" />
        </div>
        <span className="hidden sm:flex font-bold text-xl capitalize">
          TripBuddy
        </span>
      </Link>
      {/* Buttons & Profile */}
      <div className="flex gap-x-4 sm:gap-x-8">
        <Button
          onClick={() => navigate("/create-trip")}
          asChild
          variant="outline"
          className={"mt-1 bg-transparent"}
        >
          <Link to="/create-trip">
            <Plus />
            Create Trip
          </Link>
        </Button>
        <div className="flex mt-1">
          {user ? (
            <div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Mở tài khoản"
                    className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-indigo-700"
                  >
                    {user.picture ? (
                      <img
                        src={user.picture}
                        alt="userProfile"
                        height={37}
                        width={37}
                        className="rounded-full"
                      />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate("/my-trips")}>
                      My Trips
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate("/favorite-places")}
                    >
                      Favorite Places
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout}>
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button
              variant="destructive"
              onClick={() => setOpenDialog(true)}
              className="px-5!"
            >
              <User />
              Login
            </Button>
          )}
          <LoginDialog open={openDialog} onClose={() => setOpenDialog(false)} />
        </div>
      </div>
    </header>
  );
};

export default Header;
