import { assets } from "../../assets/assets";
import "./Navbar.css"

const Navbar = () => {
  return (
    <div>
      <div className="navbar">
        <img className="logo" src={assets.logo1} alt="" />
        <img className="profile" src={assets.profile_image} alt="" />
      </div>

    </div>
  )
}

export default Navbar;