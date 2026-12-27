
function Footer() {
  return (
    <footer className="flex flex-col items-center justify-between gap-2 border-t border-[#EAE2DC] bg-white px-5 py-5 text-center sm:flex-row sm:px-9">
      <p className="text-xs text-[#968B8D]">
        © {new Date().getFullYear()} Rentify. All rights reserved.
      </p>

      <div className="flex items-center gap-5 text-xs text-[#968B8D]">
        <a
          href="/privacy-policy"
          className="transition hover:text-[#C66B50]"
        >
          Privacy Policy
        </a>

        <a
          href="/terms"
          className="transition hover:text-[#C66B50]"
        >
          Terms of Service
        </a>

        <a
          href="/support"
          className="transition hover:text-[#C66B50]"
        >
          Help Center
        </a>
      </div>
    </footer>
  );
}

export default Footer;
