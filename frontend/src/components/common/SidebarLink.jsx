import { FaCode } from "react-icons/fa";
import { AiFillHome, AiOutlineFileJpg } from "react-icons/ai";
import { IoMdChatbubbles, IoMdSettings } from "react-icons/io";
import { FaUserGroup } from "react-icons/fa6";
import { CiStickyNote } from "react-icons/ci";
import { BsJournalCode } from "react-icons/bs";
import { CgProfile } from "react-icons/cg";

export const linksTop = [
  { id: "dashboard", icon: AiFillHome, text: "Dashboard", href: "/users/dashboard" },
  { id: "resumes", icon: AiOutlineFileJpg, text: "My Resumes", href: "/users/resumes" },
  { id: "ai-chat", icon: IoMdChatbubbles, text: "AI Chat", href: "/users/ai-chat" },
  { id: "interview-prep", icon: FaUserGroup, text: "Interview Prep", href: "/users/interview-prep" },
  { id: "code-review", icon: FaCode, text: "Code Review", href: "/users/code-review" },
  { id: "notes", icon: CiStickyNote, text: "Notes", href: "/users/notes" },
  { id: "job-recommendations", icon: BsJournalCode, text: "Job Recommendations", href: "/users/job-recommendations" },
];

export function getLinksBottom(userId) {
  return [
    {
      id: "profile",
      icon: CgProfile,
      text: "Profile",
      href: `/users/profile/${userId}`,
    },
    { id: "settings", icon: IoMdSettings, text: "Settings", href: "/users/settings" },
  ];
}

export const linksBottom = getLinksBottom();

export function isActiveRoute(pathname, href) {
  if (!pathname || !href) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
