"use client";

import Link from "next/link";
import {
  FaBullhorn,
  FaClipboardList,
  FaFlag,
  FaNewspaper,
  FaRegClock,
  FaSearch,
  FaUserCheck,
} from "react-icons/fa";
import { bn } from "@/utils/digits";
import { getTimeAgo } from "@/utils/timeAgo";
import { banglaFullDate } from "@/utils/banglaDate";
import { optimizedImageUrl } from "@/utils/image";
import { ROLE_LABELS_BN } from "@/utils/constants";

const KIND_ICON = {
  notice: FaBullhorn,
  blog: FaNewspaper,
  assignment: FaClipboardList,
  report: FaFlag,
  approval: FaUserCheck,
};

function ActivityActor({ actor }) {
  const name = actor?.name ?? "অজানা";
  const initial = name.trim().charAt(0) || "?";

  return (
    <span className="dash-activity-actor">
      <span className="dash-activity-avatar">
        {actor?.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={optimizedImageUrl(actor.avatar, 64)}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span aria-hidden="true">{initial}</span>
        )}
      </span>
      <b>{name}</b>
      {actor?.role ? (
        <span className="dash-activity-role">
          {ROLE_LABELS_BN[actor.role] ?? actor.role}
        </span>
      ) : null}
    </span>
  );
}

/**
 * Recent department activity. The list is built by the server from the
 * collections that already carry an actor and a timestamp, and the search box
 * filters it server-side through the URL query string.
 */
export default function OverviewActivity({
  items,
  total,
  search,
  searchInput,
  onSearchInput,
  loading,
}) {
  return (
    <section className="dash-card dash-panel">
      <div className="dash-panel-head">
        <h2 className="dash-panel-title">সাম্প্রতিক কার্যক্রম</h2>
        {!loading ? (
          <span className="dash-panel-count">{bn(total)}</span>
        ) : null}
      </div>

      <div className="dash-panel-body">
        <div className="route-search dash-activity-search">
          <FaSearch />
          <input
            type="search"
            placeholder="কার্যক্রম খুঁজুন..."
            aria-label="কার্যক্রম খুঁজুন"
            value={searchInput}
            onChange={(event) => onSearchInput(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="dash-activity-skeleton">
            {[0, 1, 2, 3].map((index) => (
              <div className="dash-skel dash-skel-row" key={index} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="dash-empty">
            <FaRegClock className="dash-empty-ic" aria-hidden="true" />
            <p>
              {search
                ? "এই অনুসন্ধানে কোনো কার্যক্রম পাওয়া যায়নি।"
                : "এখনো কোনো কার্যক্রম নেই।"}
            </p>
          </div>
        ) : (
          <div className="dash-activity-scroll">
            <ol className="dash-activity-list">
              {items.map((item) => {
                const Icon = KIND_ICON[item.kind] ?? FaRegClock;
                return (
                  <li key={item.id}>
                    <Link className="dash-activity" href={item.href}>
                      <span className="dash-activity-rail">
                        <span
                          className={`dash-activity-ic dash-kind-${item.kind}`}
                        >
                          <Icon aria-hidden="true" />
                        </span>
                      </span>

                      <span className="dash-activity-body">
                        <span className="dash-activity-top">
                          <ActivityActor actor={item.actor} />
                          <time
                            dateTime={item.at}
                            title={banglaFullDate(item.at)}
                          >
                            {getTimeAgo(item.at)}
                          </time>
                        </span>

                        <span className="dash-activity-detail">
                          {item.detail}
                        </span>
                        <span className="dash-activity-title line-clamp-2">
                          {item.title}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
