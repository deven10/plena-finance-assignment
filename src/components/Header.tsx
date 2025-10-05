import logo from "../assets/logo.svg";
import wallet from "../assets/wallet.svg";

export const Header = () => {
  return (
    <div className="flex gap-2 justify-between items-center p-3">
      <div className="flex gap-2 items-center">
        <img src={logo} loading="eager" />
        <p className="m-0 text-[#fff] font-semibold">Token Portfolio</p>
      </div>
      <button className="flex gap-2 px-3 py-2 text-[14px] rounded-full font-medium text-[#111] bg-[#A9E851]">
        <img src={wallet} loading="eager" />
        Connect Wallet
      </button>
    </div>
  );
};
