/* rev26: "Come and eat with us". Sheen's own photos of the shop front and the
   dining room now lead this section, with the live open/closed line, the hours
   and the ways to get in touch underneath. */
import Image from "next/image";
import { restaurant, directionsUrl } from "@/lib/restaurantData";
import Icon from "./Icon";
import OpenStatus from "./OpenStatus";
import s from "./LocationSection.module.css";
export default function LocationSection() {
  return (
    <section id="find" className={"location-section section-pad " + s.place}>
      <div className="container">
        <div className={s.heading}>
          <div>
            <p className="eyebrow">Dine in, takeaway or delivery</p>
            <h2>
              COME EAT
              <br />
              <span className={s.accent}>AT SHEEN.</span>
            </h2>
          </div>
          <OpenStatus className={s.status} />
        </div>
        <div className={s.photos}>
          <figure className={s.photo}>
            <Image
              src="/images/story/exterior.webp"
              alt="The Sheen shop front in Bahria Enclave, Islamabad, at night with the sign lit"
              fill
              sizes="(max-width: 767px) 100vw, 760px"
            />
          </figure>
          <figure className={s.photo}>
            <Image
              src="/images/story/inside.webp"
              alt="Inside Sheen: orange and teal chairs, tables and the menu on the wall"
              fill
              sizes="(max-width: 767px) 100vw, 460px"
            />
          </figure>
        </div>
        <div className={s.details}>
          <div>
            <h3>Address</h3>
            <p className="location-address">{restaurant.address}</p>
            <a
              className="button button-orange"
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get directions <Icon name="arrow" />
            </a>
          </div>
          <div>
            <h3>Opening hours</h3>
            <dl className={s.hours}>
              {restaurant.hours.lines.map((line) => (
                <div key={line.days}>
                  <dt>{line.days}</dt>
                  <dd>{line.time}</dd>
                </div>
              ))}
            </dl>
            <p className={s.note}>{restaurant.hours.note}</p>
          </div>
          <div>
            <h3>Say hello</h3>
            <ul className={s.links}>
              {restaurant.phone && (
                <li>
                  <a href={"tel:" + restaurant.phone}>
                    <Icon name="phone" size={18} /> {restaurant.phoneLabel}
                  </a>
                </li>
              )}
              <li>
                <a
                  href={restaurant.links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="arrow" size={18} /> Instagram
                </a>
              </li>
              <li>
                <a
                  href={restaurant.links.foodpanda}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="arrow" size={18} /> Foodpanda
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
