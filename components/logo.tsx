import Image from "next/image";

export const Logo = () => {
  return (
    <>
      <Image
        src="/documind-logo.svg"
        alt="Documind"
        width={150}
        height={30}
        className="dark:hidden block cursor-pointer"
        priority
      />
      {/* // dark background: */}
      <Image
        src="/documind-logo-white.svg"
        alt="Documind"
        width={150}
        height={30}
        className="hidden dark:block cursor-pointer"
      />
    </>
  );
};

export const IconLogo = () => {
  return (
    <Image
      src="/documind-icon.svg"
      alt="Documind"
      width={32}
      height={32}
      priority
      className="cursor-pointer"
    />
  );
};
