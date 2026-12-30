import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import {
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  Compass,
  Diamond,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Plane,
  Plus,
  Search,
  Send,
  Share2,
  Star,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";

type FeedTab = "For you" | "Following" | "Trip plans";
type SortOption = "Latest" | "Most liked";

type FeedComment = {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
};

type FeedPost = {
  id: string;
  author: string;
  avatar: string;
  verified: boolean;
  rating: string;
  hosted: string;
  time: string;
  body: string;
  extra: string;
  image: string | null;
  imageAlt: string;
  likes: number;
  commentCount: number;
  isTrip: boolean;
};

type ModalState = { type: "create" } | { type: "message"; recipient: string } | null;

const pachmarhiPost = {
  author: "Vaishali",
  avatar: `${import.meta.env.BASE_URL}images/vaishali.jpg`,
  verified: true,
  rating: "4.8",
  hosted: "6 trips hosted",
  time: "Posted 2 h ago",
  body: "Anyone up for a New Year hike in Pachmarhi? I'm looking for buddies to catch sunrise at Dhoopgarh and explore the waterfalls after. I've got a loose itinerary and room for a few more.",
  extra:
    "We can start from Pachmarhi town just before dawn, take the forest trail, and stop for chai on the way back. Happy to share the route and timings.",
  image: `${import.meta.env.BASE_URL}images/pachmarhi-sunrise.jpg`,
  imageAlt: "A hiker watching sunrise over the misty green hills of Pachmarhi",
  likes: 12,
  commentCount: 3,
  isTrip: true,
};

const seedPosts: FeedPost[] = [
  { id: "pachmarhi-1", ...pachmarhiPost },
  { id: "pachmarhi-2", ...pachmarhiPost },
  {
    id: "nisha-1",
    author: "Nisha Rao",
    avatar: `${import.meta.env.BASE_URL}images/nisha.jpg`,
    verified: false,
    rating: "4.9",
    hosted: "3 trips hosted",
    time: "Posted 5 h ago",
    body: "The best mornings are made for getting a little lost. I'm planning a slow trail walk through the rainforest this weekend.",
    extra: "We'll keep the group small, take plenty of breaks, and finish with breakfast nearby. New faces are always welcome.",
    image: `${import.meta.env.BASE_URL}images/trekkers.jpg`,
    imageAlt: "Travelers walking together on a green forest trail",
    likes: 24,
    commentCount: 8,
    isTrip: true,
  },
  {
    id: "alex-1",
    author: "Alex Moreno",
    avatar: `${import.meta.env.BASE_URL}images/alex.jpg`,
    verified: false,
    rating: "4.7",
    hosted: "2 trips hosted",
    time: "Posted yesterday",
    body: "A few days with good people, a quiet beach, and absolutely no plans. That's the whole itinerary.",
    extra: "I'll be around Siargao next month if anyone wants to explore the island together.",
    image: `${import.meta.env.BASE_URL}images/travel-friends.jpg`,
    imageAlt: "Friends spending a relaxed afternoon together outdoors",
    likes: 18,
    commentCount: 5,
    isTrip: false,
  },
];

const people = [
  { name: "Nisha Rao", place: "Bengaluru, India", avatar: `${import.meta.env.BASE_URL}images/nisha.jpg` },
  { name: "Alex Moreno", place: "Lisbon, Portugal", avatar: `${import.meta.env.BASE_URL}images/alex.jpg` },
  { name: "Leila Haddad", place: "Dubai, UAE", avatar: `${import.meta.env.BASE_URL}images/leila.jpg` },
];

const initialComments: Record<string, FeedComment[]> = {
  "pachmarhi-1": [
    {
      id: "comment-p1-1",
      author: "Nisha Rao",
      avatar: `${import.meta.env.BASE_URL}images/nisha.jpg`,
      text: "Sunrise at Dhoopgarh is so worth it. I'd love to join!",
      time: "1 h ago",
    },
    {
      id: "comment-p1-2",
      author: "Alex Moreno",
      avatar: `${import.meta.env.BASE_URL}images/alex.jpg`,
      text: "This sounds like a lovely way to start the year.",
      time: "48 min ago",
    },
    {
      id: "comment-p1-3",
      author: "Leila Haddad",
      avatar: `${import.meta.env.BASE_URL}images/leila.jpg`,
      text: "Please share the route when you have it!",
      time: "22 min ago",
    },
  ],
  "pachmarhi-2": [
    {
      id: "comment-p2-1",
      author: "Nisha Rao",
      avatar: `${import.meta.env.BASE_URL}images/nisha.jpg`,
      text: "Sunrise at Dhoopgarh is so worth it. I'd love to join!",
      time: "1 h ago",
    },
    {
      id: "comment-p2-2",
      author: "Alex Moreno",
      avatar: `${import.meta.env.BASE_URL}images/alex.jpg`,
      text: "This sounds like a lovely way to start the year.",
      time: "48 min ago",
    },
    {
      id: "comment-p2-3",
      author: "Leila Haddad",
      avatar: `${import.meta.env.BASE_URL}images/leila.jpg`,
      text: "Please share the route when you have it!",
      time: "22 min ago",
    },
  ],
  "nisha-1": [
    {
      id: "comment-n1-1",
      author: "Vaishali",
      avatar: `${import.meta.env.BASE_URL}images/vaishali.jpg`,
      text: "A forest walk sounds perfect for the weekend.",
      time: "3 h ago",
    },
  ],
  "alex-1": [],
};

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 46 46" fill="none">
        <rect width="46" height="46" rx="11" fill="#0B1E5D" />
        <path d="M15.5 5.8c10.7-2.2 20.7 5 20.7 15.7 0 8.8-6.9 15.7-15.7 15.7-8.5 0-14.8-6.3-14.8-14.4 0-5.8 3.1-10.7 8.1-13.3-2.3 4.2-2 9.6 1 13.3 4.3 5.3 12.3 6.1 17.5 1.8-1.9 6-7.5 10.2-14.1 10.2-8.9 0-15.6-6.7-15.6-15.4 0-6 3.3-11.2 8.3-13.6Z" fill="#FFE14B" />
        <circle cx="23" cy="22.9" r="10.3" fill="#0B1E5D" />
        <circle cx="23" cy="22.9" r="7.3" stroke="#FFE14B" strokeWidth="1.3" strokeDasharray="1.8 2" />
        <path d="m23.1 15.8-1.4 6-4.4 2.8.4 1.4 4.8-1.1.3 5.1 1.3.8 1.3-.9.1-5 4.1 1 .6-1.3-4.4-2.9-1.3-5.9-1.4 0Z" fill="#FFF5B8" />
        <circle cx="12.2" cy="12" r="1.2" fill="#FFF5B8" />
      </svg>
    </span>
  );
}

function Avatar({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <img className={`avatar ${className}`} src={src} alt={alt} />;
}

function SidebarItem({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`sidebar-item${active ? " active" : ""}`}
      onClick={onClick}
      title={label}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
      <span className="sidebar-item-label">{label}</span>
    </button>
  );
}

function PostCard({
  post,
  index,
  liked,
  saved,
  followed,
  joined,
  comments,
  commentCount,
  commentDraft,
  commentsOpen,
  expanded,
  menuOpen,
  likePulse,
  savePulse,
  onLike,
  onSave,
  onFollow,
  onJoin,
  onToggleComments,
  onToggleExpanded,
  onOpenMenu,
  onCloseMenu,
  onCopyLink,
  onDraftChange,
  onSubmitComment,
  onMessageHost,
  onToast,
}: {
  post: FeedPost;
  index: number;
  liked: boolean;
  saved: boolean;
  followed: boolean;
  joined: boolean;
  comments: FeedComment[];
  commentCount: number;
  commentDraft: string;
  commentsOpen: boolean;
  expanded: boolean;
  menuOpen: boolean;
  likePulse: number;
  savePulse: number;
  onLike: () => void;
  onSave: () => void;
  onFollow: () => void;
  onJoin: () => void;
  onToggleComments: () => void;
  onToggleExpanded: () => void;
  onOpenMenu: () => void;
  onCloseMenu: () => void;
  onCopyLink: () => void;
  onDraftChange: (value: string) => void;
  onSubmitComment: (event: FormEvent<HTMLFormElement>) => void;
  onMessageHost: () => void;
  onToast: (message: string) => void;
}) {
  return (
    <article
      className="post-card"
      id={post.id}
      style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}
    >
      <div className="post-header">
        <Avatar src={post.avatar} alt={`${post.author} profile`} className="post-avatar" />
        <div className="post-author-copy">
          <div className="post-name-line">
            <button
              type="button"
              className="post-author-name"
              onClick={() => onToast(`${post.author}'s profile`)}
            >
              {post.author}
            </button>
            {post.verified && (
              <span className="verified-badge" aria-label="Verified traveler">
                <Check size={11} strokeWidth={3.4} />
              </span>
            )}
          </div>
          <div className="post-meta">
            <Star size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            <span>{post.rating}</span>
            <span className="meta-dot">·</span>
            <span>{post.hosted}</span>
            <span className="meta-dot">·</span>
            <span>{post.time}</span>
          </div>
        </div>
        <div className="post-header-actions">
          <button
            type="button"
            className={`outline-button follow-button${followed ? " is-following" : ""}`}
            onClick={onFollow}
          >
            {followed ? <Check size={17} /> : <Plus size={18} strokeWidth={1.8} />}
            <span>{followed ? "Following" : "Follow"}</span>
          </button>
          <div className="menu-anchor">
            <button
              type="button"
              className="icon-button more-button"
              onClick={onOpenMenu}
              aria-label={`More options for ${post.author}'s post`}
              aria-expanded={menuOpen}
            >
              <MoreHorizontal size={21} strokeWidth={2.2} />
            </button>
            {menuOpen && (
              <div className="popover post-popover" role="menu">
                <button type="button" role="menuitem" onClick={onSave}>
                  <Bookmark size={16} />
                  <span>{saved ? "Remove from saved" : "Save post"}</span>
                </button>
                <button type="button" role="menuitem" onClick={onCopyLink}>
                  <Share2 size={16} />
                  <span>Copy link</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCloseMenu();
                    onToast("Thanks. This post has been reported for review.");
                  }}
                >
                  <span className="menu-report-mark">!</span>
                  <span>Report post</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="post-copy">
        <p>{post.body}</p>
        {expanded && <p className="post-extra-copy">{post.extra}</p>}
        <button
          type="button"
          className="see-more-button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
        >
          <span>{expanded ? "See Less" : "See More"}</span>
          <ChevronDown size={15} className={expanded ? "chevron-up" : ""} />
        </button>
      </div>

      {post.image && <img className="post-image" src={post.image} alt={post.imageAlt} />}

      <div className="post-footer">
        <div className="post-actions-left">
          <button
            type="button"
            className={`post-action like-action${liked ? " liked" : ""}`}
            onClick={onLike}
            aria-pressed={liked}
            aria-label={liked ? "Unlike post" : "Like post"}
          >
            <Heart
              key={`like-${post.id}-${likePulse}`}
              className={likePulse ? "wiggle-icon" : ""}
              size={20}
              strokeWidth={1.8}
              fill={liked ? "currentColor" : "none"}
            />
            <span>{post.likes + (liked ? 1 : 0)}</span>
          </button>
          <button
            type="button"
            className="post-action"
            onClick={onToggleComments}
            aria-expanded={commentsOpen}
            aria-label={`${commentCount} comments`}
          >
            <MessageCircle size={19} strokeWidth={1.8} />
            <span>{commentCount}</span>
          </button>
          <button type="button" className="post-action share-action" onClick={onCopyLink}>
            <Share2 size={19} strokeWidth={1.8} />
            <span>Share</span>
          </button>
          <button
            type="button"
            className={`post-action save-action${saved ? " saved" : ""}`}
            onClick={onSave}
            aria-pressed={saved}
          >
            <Bookmark
              key={`save-${post.id}-${savePulse}`}
              className={savePulse ? "wiggle-icon" : ""}
              size={19}
              strokeWidth={1.8}
              fill={saved ? "currentColor" : "none"}
            />
            <span>{saved ? "Saved" : "Save"}</span>
          </button>
        </div>
        <div className="post-actions-right">
          <button type="button" className="outline-button message-host" onClick={onMessageHost}>
            Message host
          </button>
          <button
            type="button"
            className={`primary-button join-trip${joined ? " is-joined" : ""}`}
            onClick={onJoin}
          >
            {joined ? <Check size={18} /> : <UsersRound size={19} strokeWidth={1.8} />}
            <span>{joined ? "Joined" : post.isTrip ? "Join trip" : "Join group"}</span>
          </button>
        </div>
      </div>

      {commentsOpen && (
        <section className="comments-panel" aria-label={`Comments on ${post.author}'s post`}>
          <div className="comment-list">
            {comments.map((comment) => (
              <div className="comment-row" key={comment.id}>
                <Avatar src={comment.avatar} alt={`${comment.author} profile`} className="comment-avatar" />
                <div className="comment-bubble">
                  <div className="comment-heading">
                    <span className="comment-author">{comment.author}</span>
                    <span className="comment-time">{comment.time}</span>
                  </div>
                  <p>{comment.text}</p>
                </div>
              </div>
            ))}
          </div>
          <form className="comment-form" onSubmit={onSubmitComment}>
            <Avatar src={`${import.meta.env.BASE_URL}images/me.jpg`} alt="Your profile" className="comment-avatar" />
            <label className="comment-input-wrap">
              <span className="sr-only">Write a comment</span>
              <input
                value={commentDraft}
                onChange={(event) => onDraftChange(event.target.value)}
                placeholder="Write a comment..."
                maxLength={240}
              />
            </label>
            <button
              type="submit"
              className="send-comment-button"
              aria-label="Post comment"
              disabled={!commentDraft.trim()}
            >
              <Send size={17} />
            </button>
          </form>
        </section>
      )}
    </article>
  );
}

function RecommendationSidebar({
  followedPeople,
  joinedGroups,
  onFollow,
  onJoinGroup,
  onToast,
}: {
  followedPeople: string[];
  joinedGroups: string[];
  onFollow: (name: string) => void;
  onJoinGroup: (name: string) => void;
  onToast: (message: string) => void;
}) {
  const groups = [
    { name: "Weekend Trekkers", members: "2.4k members", image: `${import.meta.env.BASE_URL}images/trekkers.jpg` },
    { name: "Solo, Not Alone", members: "1.8k members", image: `${import.meta.env.BASE_URL}images/travel-friends.jpg` },
  ];

  return (
    <aside className="right-sidebar" aria-label="Travel suggestions">
      <section className="right-card people-card">
        <h2>People to Connect With</h2>
        <div className="people-list">
          {people.map((person) => {
            const isFollowing = followedPeople.includes(person.name);
            return (
              <div className="person-row" key={person.name}>
                <Avatar src={person.avatar} alt={`${person.name} profile`} className="person-avatar" />
                <div className="person-copy">
                  <span className="person-name">{person.name}</span>
                  <span className="person-place">{person.place}</span>
                </div>
                <button
                  type="button"
                  className={`mini-outline-button${isFollowing ? " is-following" : ""}`}
                  onClick={() => onFollow(person.name)}
                  aria-pressed={isFollowing}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              </div>
            );
          })}
        </div>
        <button type="button" className="text-link" onClick={() => onToast("More travel buddies are on their way.")}>
          <span>Explore people</span>
          <ArrowRight size={15} />
        </button>
      </section>

      <section className="right-card destinations-card">
        <h2>Trending Destinations</h2>
        <div className="destination-grid">
          <button
            type="button"
            className="destination-item"
            onClick={() => onToast("Exploring Siargao, Philippines")}
          >
            <img src={`${import.meta.env.BASE_URL}images/siargao.jpg`} alt="Turquoise shoreline in Siargao" />
            <span className="destination-name">Siargao</span>
            <span className="destination-place">Philippines</span>
          </button>
          <button
            type="button"
            className="destination-item"
            onClick={() => onToast("Exploring Cappadocia, Turkiye")}
          >
            <img src={`${import.meta.env.BASE_URL}images/cappadocia.jpg`} alt="Hot air balloons above Cappadocia" />
            <span className="destination-name">Cappadocia</span>
            <span className="destination-place">T&uuml;rkiye</span>
          </button>
        </div>
      </section>

      <section className="right-card groups-card">
        <h2>Suggested Groups</h2>
        <div className="group-list">
          {groups.map((group) => {
            const isJoined = joinedGroups.includes(group.name);
            return (
              <div className="group-row" key={group.name}>
                <img className="group-avatar" src={group.image} alt="" />
                <div className="group-copy">
                  <span className="group-name">{group.name}</span>
                  <span className="group-members">{group.members}</span>
                </div>
                <button
                  type="button"
                  className={`mini-outline-button group-join-button${isJoined ? " is-following" : ""}`}
                  onClick={() => onJoinGroup(group.name)}
                  aria-pressed={isJoined}
                >
                  {isJoined ? "Joined" : "Join"}
                </button>
              </div>
            );
          })}
        </div>
        <button type="button" className="text-link" onClick={() => onToast("More travel groups are on their way.")}>
          <span>Browse groups</span>
          <ArrowRight size={15} />
        </button>
      </section>

      <footer className="right-footer">
        <div className="footer-links">
          {["About", "Community guidelines", "Privacy"].map((link) => (
            <button type="button" key={link} onClick={() => onToast(`${link} information`)}>
              {link}
            </button>
          ))}
        </div>
        <p>&copy; 2027 Travel Buddy</p>
      </footer>
    </aside>
  );
}

function FeedDialog({
  modal,
  onClose,
  onCreate,
  onSendMessage,
}: {
  modal: Exclude<ModalState, null>;
  onClose: () => void;
  onCreate: (text: string) => void;
  onSendMessage: (recipient: string, message: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const isCreate = modal.type === "create";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    if (modal.type === "create") onCreate(draft.trim());
    else onSendMessage(modal.recipient, draft.trim());
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section
        className="feed-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feed-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-header">
          <h2 id="feed-dialog-title">{isCreate ? "Create a post" : `Message ${modal.type === "message" ? modal.recipient : "host"}`}</h2>
          <button type="button" className="icon-button dialog-close" onClick={onClose} aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={submit}>
          {isCreate ? (
            <div className="dialog-author">
              <Avatar src={`${import.meta.env.BASE_URL}images/me.jpg`} alt="Your profile" className="dialog-avatar" />
              <div>
                <strong>Maya Chen</strong>
                <span>Share with the Travel Buddy community</span>
              </div>
            </div>
          ) : (
            <p className="message-context">Send a note to {modal.type === "message" ? modal.recipient : "the trip host"}.</p>
          )}
          <label className="sr-only" htmlFor="dialog-draft">
            {isCreate ? "Your travel post" : "Your message"}
          </label>
          <textarea
            id="dialog-draft"
            className="dialog-textarea"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={isCreate ? "Where are you headed, or what did you discover?" : "Write a message..."}
            autoFocus
            maxLength={600}
          />
          <div className="dialog-actions">
            <span className="dialog-hint">{draft.length}/600</span>
            <button type="button" className="outline-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button dialog-submit" disabled={!draft.trim()}>
              {isCreate ? "Share post" : "Send message"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const sidebarExpanded = !collapsed || sidebarHovered;
  const [activeNav, setActiveNav] = useState("Feed");
  const [activeTab, setActiveTab] = useState<FeedTab>("For you");
  const [sortOption, setSortOption] = useState<SortOption>("Latest");
  const [posts, setPosts] = useState<FeedPost[]>(seedPosts);
  const [search, setSearch] = useState("");
  const [followedPeople, setFollowedPeople] = useState<string[]>([]);
  const [joinedGroups, setJoinedGroups] = useState<string[]>([]);
  const [joinedTrips, setJoinedTrips] = useState<string[]>([]);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [savedPosts, setSavedPosts] = useState<string[]>([]);
  const [openComments, setOpenComments] = useState<string[]>([]);
  const [expandedPosts, setExpandedPosts] = useState<string[]>([]);
  const [openPostMenu, setOpenPostMenu] = useState<string | null>(null);
  const [sortOpen, setSortOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [commentsByPost, setCommentsByPost] = useState(initialComments);
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [likePulses, setLikePulses] = useState<Record<string, number>>({});
  const [savePulses, setSavePulses] = useState<Record<string, number>>({});
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const feedScrollerRef = useRef<HTMLElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!modal && !profileOpen && !sortOpen && !openPostMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModal(null);
        setProfileOpen(false);
        setSortOpen(false);
        setOpenPostMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal, profileOpen, sortOpen, openPostMenu]);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }

  function toggleListValue(setter: Dispatch<SetStateAction<string[]>>, value: string) {
    setter((current) => (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]));
  }

  function toggleFollow(name: string) {
    setFollowedPeople((current) =>
      current.includes(name) ? current.filter((person) => person !== name) : [...current, name],
    );
  }

  function toggleLike(postId: string) {
    toggleListValue(setLikedPosts, postId);
    setLikePulses((current) => ({ ...current, [postId]: (current[postId] ?? 0) + 1 }));
  }

  function toggleSave(postId: string) {
    toggleListValue(setSavedPosts, postId);
    setSavePulses((current) => ({ ...current, [postId]: (current[postId] ?? 0) + 1 }));
    setOpenPostMenu(null);
  }

  function toggleComments(postId: string) {
    toggleListValue(setOpenComments, postId);
  }

  function toggleExpanded(postId: string) {
    toggleListValue(setExpandedPosts, postId);
  }

  function toggleTrip(postId: string) {
    toggleListValue(setJoinedTrips, postId);
  }

  function toggleGroup(name: string) {
    toggleListValue(setJoinedGroups, name);
  }

  function fallbackCopy(text: string) {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand("copy");
    } catch {
      // Clipboard access may be restricted outside secure contexts.
    } finally {
      document.body.removeChild(input);
    }
  }

  async function copyPostLink(postId: string) {
    const link = `${window.location.origin}${window.location.pathname}#${postId}`;
    setOpenPostMenu(null);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(link);
      else fallbackCopy(link);
      showToast("Post link copied to clipboard");
    } catch {
      fallbackCopy(link);
      showToast("Post link copied to clipboard");
    }
  }

  function submitComment(event: FormEvent<HTMLFormElement>, postId: string) {
    event.preventDefault();
    const text = (commentDrafts[postId] ?? "").trim();
    if (!text) return;
    const comment: FeedComment = {
      id: `comment-${Date.now()}`,
      author: "Maya Chen",
      avatar: `${import.meta.env.BASE_URL}images/me.jpg`,
      text,
      time: "Just now",
    };
    setCommentsByPost((current) => ({ ...current, [postId]: [...(current[postId] ?? []), comment] }));
    setCommentCounts((current) => {
      const post = posts.find((item) => item.id === postId);
      return { ...current, [postId]: (current[postId] ?? post?.commentCount ?? 0) + 1 };
    });
    setCommentDrafts((current) => ({ ...current, [postId]: "" }));
  }

  function createPost(text: string) {
    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      author: "Maya Chen",
      avatar: `${import.meta.env.BASE_URL}images/me.jpg`,
      verified: false,
      rating: "4.9",
      hosted: "2 trips hosted",
      time: "Posted just now",
      body: text,
      extra: "",
      image: null,
      imageAlt: "",
      likes: 0,
      commentCount: 0,
      isTrip: false,
    };
    setPosts((current) => [newPost, ...current]);
    setActiveTab("For you");
    setActiveNav("Feed");
    setSearch("");
    setModal(null);
    if (feedScrollerRef.current) feedScrollerRef.current.scrollTop = 0;
    showToast("Your post was shared with the community");
  }

  function sendMessage(recipient: string, message: string) {
    setModal(null);
    showToast(`Message sent to ${recipient}`);
    void message;
  }

  function selectNavigation(label: string) {
    setActiveNav(label);
    if (label === "Feed") {
      setActiveTab("For you");
      setSearch("");
      if (feedScrollerRef.current) feedScrollerRef.current.scrollTop = 0;
    } else {
      showToast(`${label} selected`);
    }
  }

  function selectTab(tab: FeedTab) {
    setActiveTab(tab);
    if (feedScrollerRef.current) feedScrollerRef.current.scrollTop = 0;
  }

  const normalizedSearch = search.trim().toLowerCase();
  let visiblePosts = posts.filter((post) => {
    const matchesTab =
      activeTab === "For you" ||
      (activeTab === "Following" && followedPeople.includes(post.author)) ||
      (activeTab === "Trip plans" && post.isTrip);
    const searchableText = `${post.author} ${post.body} ${post.extra}`.toLowerCase();
    return matchesTab && (!normalizedSearch || searchableText.includes(normalizedSearch));
  });
  if (sortOption === "Most liked") {
    visiblePosts = [...visiblePosts].sort((a, b) => b.likes - a.likes);
  }

  const layoutStyle = {
    "--sidebar-width": sidebarExpanded ? "304px" : "76px",
  } as CSSProperties;

  const exploreItems: { label: string; icon: LucideIcon }[] = [
    { label: "Feed", icon: Home },
    { label: "Find buddies", icon: Compass },
    { label: "Groups", icon: UsersRound },
    { label: "Flights & services", icon: Plane },
  ];
  const accountItems: { label: string; icon: LucideIcon }[] = [
    { label: "Notifications", icon: Bell },
    { label: "Chat", icon: MessageCircle },
    { label: "Premium", icon: Diamond },
    { label: "More", icon: MoreHorizontal },
  ];

  return (
    <div className="app-shell" style={layoutStyle}>
      <aside
        className={`sidebar${sidebarExpanded ? " is-expanded" : " is-collapsed"}`}
        onMouseEnter={() => {
          if (collapsed) setSidebarHovered(true);
        }}
        onMouseLeave={() => setSidebarHovered(false)}
      >
        <button
          type="button"
          className="brand-button"
          onClick={() => setCollapsed((current) => !current)}
          aria-label={collapsed ? "Expand Travel Buddy navigation" : "Collapse Travel Buddy navigation"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <BrandMark />
          <span className="brand-name">Travel Buddy</span>
        </button>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-group">
            <p className="sidebar-group-title">Explore</p>
            <div className="sidebar-items">
              {exploreItems.map((item) => (
                <SidebarItem
                  key={item.label}
                  icon={item.icon}
                  label={item.label}
                  active={activeNav === item.label}
                  onClick={() => selectNavigation(item.label)}
                />
              ))}
            </div>
          </div>
          <div className="sidebar-group account-group">
            <p className="sidebar-group-title">Your account</p>
            <div className="sidebar-items">
              {accountItems.map((item) => (
                <SidebarItem
                  key={item.label}
                  icon={item.icon}
                  label={item.label}
                  active={activeNav === item.label}
                  onClick={() => selectNavigation(item.label)}
                />
              ))}
            </div>
          </div>
        </nav>
      </aside>

      <header className="topbar">
        <label className="top-search">
          <Search size={19} strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">Search Travel Buddy</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search Travel Buddy"
          />
        </label>
        <div className="topbar-actions">
          <button type="button" className="primary-button create-post-button" onClick={() => setModal({ type: "create" })}>
            <Plus size={19} strokeWidth={2.5} />
            <span>Create post</span>
          </button>
          <div className="profile-anchor">
            <button
              type="button"
              className="profile-button"
              onClick={() => setProfileOpen((current) => !current)}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
            >
              <Avatar src={`${import.meta.env.BASE_URL}images/me.jpg`} alt="Maya Chen" className="profile-avatar" />
            </button>
            {profileOpen && (
              <div className="popover profile-popover" role="menu">
                <div className="profile-popover-heading">
                  <Avatar src={`${import.meta.env.BASE_URL}images/me.jpg`} alt="Maya Chen" className="profile-popover-avatar" />
                  <div>
                    <strong>Maya Chen</strong>
                    <span>Travel Buddy member</span>
                  </div>
                </div>
                {["Your profile", "Account settings", "Sign out"].map((label) => (
                  <button
                    type="button"
                    role="menuitem"
                    key={label}
                    onClick={() => {
                      setProfileOpen(false);
                      showToast(`${label} selected`);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="main-area">
        <section className="feed-scroll" ref={feedScrollerRef} aria-label="Community feed">
          <div className="feed-content">
            <div className="feed-topline">
              <div className="feed-tabs" role="tablist" aria-label="Feed type">
                {(["For you", "Following", "Trip plans"] as FeedTab[]).map((tab) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    className={`feed-tab${activeTab === tab ? " selected" : ""}`}
                    key={tab}
                    onClick={() => selectTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="sort-anchor">
                <button
                  type="button"
                  className="outline-button sort-button"
                  onClick={() => setSortOpen((current) => !current)}
                  aria-expanded={sortOpen}
                >
                  <span>{sortOption}</span>
                  <ChevronDown size={15} className={sortOpen ? "chevron-up" : ""} />
                </button>
                {sortOpen && (
                  <div className="popover sort-popover" role="menu">
                    {(["Latest", "Most liked"] as SortOption[]).map((option) => (
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={sortOption === option}
                        key={option}
                        onClick={() => {
                          setSortOption(option);
                          setSortOpen(false);
                        }}
                      >
                        <span>{option}</span>
                        {sortOption === option && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {visiblePosts.length ? (
              <div className="post-list">
                {visiblePosts.map((post, index) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    index={index}
                    liked={likedPosts.includes(post.id)}
                    saved={savedPosts.includes(post.id)}
                    followed={followedPeople.includes(post.author)}
                    joined={joinedTrips.includes(post.id)}
                    comments={commentsByPost[post.id] ?? []}
                    commentCount={commentCounts[post.id] ?? post.commentCount}
                    commentDraft={commentDrafts[post.id] ?? ""}
                    commentsOpen={openComments.includes(post.id)}
                    expanded={expandedPosts.includes(post.id)}
                    menuOpen={openPostMenu === post.id}
                    likePulse={likePulses[post.id] ?? 0}
                    savePulse={savePulses[post.id] ?? 0}
                    onLike={() => toggleLike(post.id)}
                    onSave={() => toggleSave(post.id)}
                    onFollow={() => toggleFollow(post.author)}
                    onJoin={() => toggleTrip(post.id)}
                    onToggleComments={() => toggleComments(post.id)}
                    onToggleExpanded={() => toggleExpanded(post.id)}
                    onOpenMenu={() => setOpenPostMenu((current) => (current === post.id ? null : post.id))}
                    onCloseMenu={() => setOpenPostMenu(null)}
                    onCopyLink={() => void copyPostLink(post.id)}
                    onDraftChange={(value) => setCommentDrafts((current) => ({ ...current, [post.id]: value }))}
                    onSubmitComment={(event) => submitComment(event, post.id)}
                    onMessageHost={() => setModal({ type: "message", recipient: post.author })}
                    onToast={showToast}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-feed">
                <div className="empty-feed-icon"><MapPin size={21} /></div>
                <p>{activeTab === "Following" ? "Your travel circle is just getting started." : "No posts match your search."}</p>
                <span>{activeTab === "Following" ? "Follow a few travelers to see their plans here." : "Try another name or destination."}</span>
                {activeTab === "Following" && (
                  <button type="button" className="outline-button" onClick={() => selectTab("For you")}>
                    Explore the feed
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        <RecommendationSidebar
          followedPeople={followedPeople}
          joinedGroups={joinedGroups}
          onFollow={toggleFollow}
          onJoinGroup={toggleGroup}
          onToast={showToast}
        />
      </main>

      {modal && (
        <FeedDialog
          key={modal.type === "message" ? `message-${modal.recipient}` : "create"}
          modal={modal}
          onClose={() => setModal(null)}
          onCreate={createPost}
          onSendMessage={sendMessage}
        />
      )}

      {toast && (
        <div className="toast-message" role="status" aria-live="polite">
          <span className="toast-check"><Check size={14} strokeWidth={3} /></span>
          {toast}
        </div>
      )}
    </div>
  );
}