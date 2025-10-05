import logo from "../assets/logo.svg";
import { ConnectWallet } from "./ConnectWallet";

export const Header = () => {
  return (
    <div className="flex gap-2 justify-between items-center p-3">
      <div className="flex gap-2 items-center">
        <img src={logo} loading="eager" />
        <p className="m-0 text-[#fff] font-semibold">Token Portfolio</p>
      </div>
      <ConnectWallet />
    </div>
  );
};
