import { Link } from "react-router-dom";
import { FiGithub, FiInstagram, FiLinkedin } from "react-icons/fi";

const socialLinks = [
  { href: "https://github.com/seu-user", icon: <FiGithub size={20} />, label: "GitHub" },
  { href: "https://instagram.com/seu-user", icon: <FiInstagram size={20} />, label: "Instagram" },
  { href: "https://www.linkedin.com/in/nycollas-capelum-8b6a8723b", icon: <FiLinkedin size={20} />, label: "LinkedIn" },
];

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-black text-white border-t border-neutral-800 py-6 px-4">
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-4">

        {/* Logo */}
        <Link to="/home" className="flex items-center">
          <span className="text-red-600 font-bold text-xl">Cine</span>
          <span className="text-white font-bold text-xl">Find</span>
        </Link>

        {/* Redes sociais */}
        <div className="flex gap-5">
          {socialLinks.map(({ href, icon, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="text-gray-400 hover:text-red-600 transition-colors duration-200"
            >
              {icon}
            </a>
          ))}
        </div>

        {/* Copyright */}
        <p className="text-gray-500 text-xs">
          © {year} CineFind. Todos os direitos reservados.
        </p>

      </div>
    </footer>
  );
}

export default Footer;