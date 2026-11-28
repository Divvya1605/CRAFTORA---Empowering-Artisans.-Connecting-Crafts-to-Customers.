import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <p className="footer__name">CRAFTORA</p>
          <p>Discover the Craft. Connect with the Creator.</p>
        </div>
        <div>
          <h3>Disciplines</h3>
          <ul>
            <li><Link to="/explore?category=pottery">Pottery &amp; Clay</Link></li>
            <li><Link to="/explore?category=handloom">Handloom Textiles</Link></li>
            <li><Link to="/explore?category=woodcraft">Woodcraft &amp; Brass</Link></li>
            <li><Link to="/explore?category=paintings">Folk Paintings</Link></li>
          </ul>
        </div>
        <div>
          <h3>Explore</h3>
          <ul>
            <li><Link to="/artisans">Meet Our Artisans</Link></li>
            <li><Link to="/craft-finder">Craft Finder</Link></li>
            <li><Link to="/product/jaipur-blue-pottery-vase#passport">Craft Passport</Link></li>
          </ul>
        </div>
        <div>
          <h3>Patronage</h3>
          <ul className="footer__plain">
            <li>85% Direct Artisan Payout</li>
            <li>Insured Pan-India Delivery</li>
            <li><a href="mailto:care@craftora.in">care@craftora.in</a></li>
          </ul>
        </div>
      </div>
      <div className="container footer__legal">
        <span>© 2026 CRAFTORA Heritage Marketplace. All rights reserved.</span>
        <span>Handcrafted in India</span>
      </div>
    </footer>
  )
}
