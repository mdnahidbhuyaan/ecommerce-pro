/* eslint-disable no-unused-vars */
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Headphones,
  Mail,
  MapPin,
  Phone,
  Globe,
  MessageCircle,
  Send,
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-[1400px] px-5 py-12 sm:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/shop/home" className="mb-5 flex items-center gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600">
                <ShoppingBag className="h-6 w-6 text-white" />
              </div>

              <span className="text-2xl font-extrabold text-white">
                E-Commerce
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-slate-400">
              Discover quality products with a smooth and enjoyable online
              shopping experience.
            </p>

            <div className="mt-5 flex gap-3">
              {[Globe, MessageCircle, Send].map((Icon, index) => (
                <div
                  key={index}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-slate-800 transition-all duration-300 hover:-translate-y-1 hover:bg-blue-600"
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-lg font-bold text-white">Quick Links</h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/shop/home"
                  className="transition-colors hover:text-blue-400"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/shop/listing"
                  className="transition-colors hover:text-blue-400"
                >
                  Products
                </Link>
              </li>
              <li>
                <Link
                  to="/shop/search"
                  className="transition-colors hover:text-blue-400"
                >
                  Search Products
                </Link>
              </li>
              <li>
                <Link
                  to="/shop/account"
                  className="transition-colors hover:text-blue-400"
                >
                  My Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-5 text-lg font-bold text-white">Categories</h3>

            <ul className="space-y-3 text-sm">
              {["Men", "Women", "Kids", "Accessories", "Footwear"].map(
                (category) => (
                  <li key={category}>
                    <Link
                      to="/shop/listing"
                      className="transition-colors hover:text-blue-400"
                    >
                      {category}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-lg font-bold text-white">Contact Us</h3>

            <div className="space-y-4 text-sm text-slate-400">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-blue-400" />
                <span>Bangladesh</span>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-blue-400" />
                <span>support@example.com</span>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-blue-400" />
                <span>Contact Support</span>
              </div>

              <div className="flex items-center gap-3">
                <Headphones className="h-5 w-5 shrink-0 text-blue-400" />
                <span>Customer Assistance</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-7 text-center sm:flex-row">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} E-Commerce. All rights reserved.
          </p>

          <p className="text-sm font-medium text-slate-400">
            Designed with ❤️ for a better shopping experience.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
