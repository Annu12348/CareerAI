
"use client"

import React, { useRef, useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import SideBar from '../../../../../components/common/SideBar'
import { SidebarProvider } from '../../../../../components/common/SidebarContext'
import useUserProfile from '../../../../../features/auth/hooks/useUserProfile'

import { FaCamera } from "react-icons/fa"
import { CiEdit } from "react-icons/ci"
import { FaLocationDot } from "react-icons/fa6"
import { MdVerified } from "react-icons/md"
import { FaLinkedin } from "react-icons/fa6"
import { FaGithub } from "react-icons/fa"
import { PiLink } from "react-icons/pi"
import Link from 'next/link'
import { SiLeetcode } from "react-icons/si"
import { CiUser } from "react-icons/ci"
import { CgMail } from "react-icons/cg"
import { FaPhone } from "react-icons/fa6"
import { GiSkills } from "react-icons/gi"
import { FaJs } from "react-icons/fa"
import { SiExpress } from "react-icons/si"
import { FaReact } from "react-icons/fa"
import { RiNextjsFill } from "react-icons/ri"
import { FaNode } from "react-icons/fa"
import { RiTailwindCssFill } from "react-icons/ri"
import { GiProgression } from "react-icons/gi"
import { BiSolidFilePdf } from "react-icons/bi"
import { GrInProgress } from "react-icons/gr"
import { FaBrain } from "react-icons/fa"
import { RiDashboardHorizontalFill } from "react-icons/ri"
import { LuClock } from "react-icons/lu"

const DEFAULT_PROFILE_PHOTO =
  "https://plus.unsplash.com/premium_photo-1681493353999-a3eea8b95e1d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"

const BANNER_PHOTO =
  "https://plus.unsplash.com/premium_photo-1789574559740-110baaf35a3a?w=1200&auto=format&fit=crop&q=70"

const LEVEL_CONFIG = {
  Basic: {
    width: "w-[32%]",
    badge: "bg-slate-100 text-slate-700 border-slate-200"
  },
  Intermediate: {
    width: "w-[58%]",
    badge: "bg-blue-50 text-blue-700 border-blue-200"
  },
  Advanced: {
    width: "w-[85%]",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200"
  },
}

const SKILL_ICON_COLORS = {
  javascript: "text-amber-500",
  "express.js": "text-slate-800",
  "react.js": "text-sky-500",
  "next.js": "text-slate-900",
  "node.js": "text-emerald-600",
  "tailwind CSS": "text-cyan-500",
  "Git & GitHub": "text-orange-600",
  mongoDB: "text-green-600",
}

const page = () => {

  const { user } = useSelector((store) => store.Auth)

  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  const [profilePhoto, setProfilePhoto] = useState(
    DEFAULT_PROFILE_PHOTO
  )

  const [photoFile, setPhotoFile] = useState(null)

  const fileInputRef = useRef(null)
  const previewUrlRef = useRef(null)

  // Profile Image API Hook
  const {
    userProfileImage,
    loading: profileUploading,
    error: profileError,
  } = useUserProfile()


  // Initial Mount
  useEffect(() => {
    setMounted(true)
  }, [])


  // Sync profile image from Redux user
  useEffect(() => {
    const reduxImage = user?.profileImage?.url

    if (reduxImage) {
      setProfilePhoto(reduxImage)
    } else {
      setProfilePhoto(DEFAULT_PROFILE_PHOTO)
    }
  }, [user?.profileImage?.url])


  // Cleanup Blob URL
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])


  // Open File Selector
  const handleCameraClick = () => {
    if (profileUploading) return

    fileInputRef.current?.click()
  }


  // Profile Image Upload
  const handlePhotoChange = async (e) => {

    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ]

    // Image validation
    if (!allowedTypes.includes(file.type)) {
      e.target.value = ""
      alert("Please select a JPG, PNG or WEBP image.")
      return
    }

    // Validate image size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      e.target.value = ""
      alert("Image size must be less than 5MB.")
      return
    }

    // Keep previous image for rollback
    const previousPhoto = user?.profileImage?.url || DEFAULT_PROFILE_PHOTO

    // Create local preview
    const previewUrl = URL.createObjectURL(file)

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }

    previewUrlRef.current = previewUrl

    setPhotoFile(file)
    setProfilePhoto(previewUrl)

    // Reset input
    e.target.value = ""

    try {
      // API upload + Redux update
      const profileImage = await userProfileImage(file)

      if (!profileImage?.url) {
        throw new Error("Profile image URL not found")
      }

      // Set uploaded image
      setProfilePhoto(profileImage.url)
      setPhotoFile(null)

      // Cleanup preview
      URL.revokeObjectURL(previewUrl)
      previewUrlRef.current = null
    } catch (error) {
      // Restore previous image
      setProfilePhoto(previousPhoto)
      setPhotoFile(null)

      URL.revokeObjectURL(previewUrl)
      previewUrlRef.current = null

      console.error("Profile image upload failed:", error)
    }
  }


  const skills = [
    "MERN Stack",
    "React",
    "Node.js",
    "Express.js",
    "MongoDB",
    "JavaScript",
    "Problem Solving",
    "AI / ML",
  ]


  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "resumes", label: "Resumes" },
    { id: "skills", label: "Skills" },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
    { id: "projects", label: "Projects" },
    { id: "achievements", label: "Achievements" },
  ]


  const progressSkills = [
    { icon: <FaJs />, skill: "javascript", level: "Advanced" },
    { icon: <SiExpress />, skill: "express.js", level: "Basic" },
    { icon: <FaReact />, skill: "react.js", level: "Intermediate" },
    { icon: <RiNextjsFill />, skill: "next.js", level: "Advanced" },
    { icon: <FaNode />, skill: "node.js", level: "Intermediate" },
    { icon: <RiTailwindCssFill />, skill: "tailwind CSS", level: "Basic" },
    { icon: <RiNextjsFill />, skill: "Git & GitHub", level: "Advanced" },
    { icon: <FaReact />, skill: "mongoDB", level: "Intermediate" },
  ]


  const resumes = [
    { icon: <BiSolidFilePdf />, total: 3, text: "Total Resumes" },
    { icon: <FaBrain />, total: 2, text: "AI Generated" },
    { icon: <GrInProgress />, total: "56%", text: "Avg. ATS Score" },
    { icon: <RiDashboardHorizontalFill />, total: 5, text: "Templates Used" },
  ]


  const contactsLeft = [
    {
      icon: <CgMail />,
      iconClass: "text-blue-600",
      label: "Email",
      value: "annu37752@gmail.com",
    },
    {
      icon: <FaPhone />,
      iconClass: "text-slate-800",
      label: "Phone",
      value: "+91 8959732124",
    },
    {
      icon: <FaLocationDot />,
      iconClass: "text-rose-600",
      label: "Location",
      value: "Indore, Madhya Pradesh, India",
    },
  ]


  const contactsRight = [
    {
      icon: <FaLinkedin />,
      iconClass: "text-blue-600",
      label: "LinkedIn",
      value: "linkedin.com/in/annu-singh-458ab9292",
    },
    {
      icon: <FaGithub />,
      iconClass: "text-slate-900",
      label: "GitHub",
      value: "github.com/Annu12348",
    },
    {
      icon: <PiLink />,
      iconClass: "text-indigo-600",
      label: "Portfolio",
      value: "portfolio-annu-singh-nj6n.onrender.com",
    },
  ]


  const displayName = mounted
    ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Annu Singh"
    : ""


  return (

    <SidebarProvider>

      <div className="w-full flex min-h-screen text-white">

        <SideBar />

        <div className="w-[84%] min-h-screen ml-60.5 bg-zinc-100 p-3 pl-8 text-slate-900">

          <div className="space-y-4">

            {/* Hero Profile Card */}

            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">

              <div className="relative h-48 w-full sm:h-56">

                <img
                  src={BANNER_PHOTO}
                  alt="Profile banner"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/20" />

                <button
                  type="button"
                  className="absolute right-4 top-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/25 bg-slate-950/55 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:bg-slate-950/75 sm:text-sm"
                >
                  <CiEdit className="text-lg" />
                  Edit Profile
                </button>

              </div>


              <div className="relative px-5 pb-5 sm:px-7">

                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end">

                    {/* Avatar + Camera Trigger */}

                    <div className="relative -mt-16 h-28 w-28 shrink-0 sm:-mt-20 sm:h-32 sm:w-32">

                      <div className="h-full w-full overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-md ring-1 ring-slate-200">

                        <img
                          src={profilePhoto}
                          alt="Profile avatar"
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />

                      </div>


                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        disabled={profileUploading}
                        className="hidden"
                      />


                      <button
                        type="button"
                        onClick={handleCameraClick}
                        disabled={profileUploading}
                        title="Change profile photo"
                        aria-label="Change profile photo"
                        className="absolute bottom-1 right-1 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-blue-600 text-sm text-white shadow-md transition hover:scale-105 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >

                        {profileUploading ? (

                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

                        ) : (

                          <FaCamera />

                        )}

                      </button>

                    </div>


                    {/* Identity */}

                    <div className="space-y-1.5 pt-1">

                      <div className="flex flex-wrap items-center gap-2">

                        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                          {displayName}
                        </h1>

                        <MdVerified
                          className="text-xl text-blue-600"
                          title="Verified Profile"
                        />

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">

                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                          Available for opportunities

                        </span>

                      </div>


                      <p className="text-sm font-medium text-slate-600">
                        MERN Stack Developer <span className="mx-1.5 text-slate-300">|</span> AI Enthusiast
                      </p>


                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 sm:text-sm">

                        <span className="inline-flex items-center gap-1.5">

                          <FaLocationDot className="text-slate-400" />

                          Indore, Madhya Pradesh, India

                        </span>


                        {photoFile && (

                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                            Local preview: {photoFile.name}
                          </span>

                        )}

                      </div>


                      {/* Upload Error */}

                      {profileError && (

                        <p className="mt-2 text-xs font-medium text-red-600">
                          {profileError}
                        </p>

                      )}

                    </div>

                  </div>


                  {/* Social Links */}

                  <div className="flex items-center gap-2.5">

                    <Link
                      href="https://www.linkedin.com/in/annu-singh-458ab9292/?isSelfProfile=true"
                      target="_blank"
                      aria-label="LinkedIn"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                    >
                      <FaLinkedin />
                    </Link>


                    <Link
                      href="https://github.com/Annu12348"
                      target="_blank"
                      aria-label="GitHub"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-slate-900 transition hover:border-slate-300 hover:bg-slate-100"
                    >
                      <FaGithub />
                    </Link>


                    <Link
                      href="https://leetcode.com/u/AnnuSingh1234/"
                      target="_blank"
                      aria-label="LeetCode"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-amber-500 transition hover:border-amber-200 hover:bg-amber-50"
                    >
                      <SiLeetcode />
                    </Link>


                    <Link
                      href="https://portfolio-annu-singh-nj6n.onrender.com/"
                      target="_blank"
                      aria-label="Portfolio"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                    >
                      <PiLink />
                    </Link>

                  </div>

                </div>


                {/* Section Tabs */}

                <nav
                  aria-label="Profile sections"
                  className="mt-5 flex gap-1 overflow-x-auto border-t border-slate-100 pt-3"
                >

                  {tabs.map((tab) => {

                    const isActive = activeTab === tab.id

                    return (

                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`shrink-0 cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${isActive
                          ? "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                      >
                        {tab.label}
                      </button>

                    )

                  })}

                </nav>

              </div>

            </section>


            {/* Main Content Grid */}

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">


              {/* Left Column */}

              <div className="space-y-5 lg:col-span-7">


                {/* About Me */}

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

                  <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3">

                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-xl text-slate-700">
                        <CiUser />
                      </span>

                      <div>

                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                          About Me
                        </h2>

                        <p className="text-xs text-slate-500">
                          Summary & contact details
                        </p>

                      </div>

                    </div>


                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 sm:text-sm"
                    >
                      <CiEdit className="text-lg" />
                      Edit
                    </button>

                  </div>


                  <p className="mt-4 text-sm leading-relaxed text-slate-600">

                    I am a MERN Stack Developer with 1 year of experience in building web applications using React.js, Next.js, Node.js, Express.js, and MongoDB. I have experience with REST APIs, authentication, Redux, Socket.IO, and AI integration. I am passionate about learning new technologies and building scalable, production-ready applications.

                  </p>


                  <div className="mt-4 flex flex-wrap gap-2 border-b border-slate-100 pb-5">

                    {skills.map((skill, index) => (

                      <span
                        key={index}
                        className="rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1 text-xs font-semibold text-blue-800"
                      >
                        {skill}
                      </span>

                    ))}

                  </div>


                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:divide-x sm:divide-slate-100">

                    <div className="space-y-4">

                      {contactsLeft.map((item, idx) => (

                        <div key={idx} className="flex items-center gap-3.5">

                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg ${item.iconClass}`}>
                            {item.icon}
                          </span>

                          <div className="min-w-0">

                            <p className="text-xs font-semibold text-slate-900">
                              {item.label}
                            </p>

                            <p className="truncate text-xs text-slate-500">
                              {item.value}
                            </p>

                          </div>

                        </div>

                      ))}

                    </div>


                    <div className="space-y-4 sm:pl-5">

                      {contactsRight.map((item, idx) => (

                        <div key={idx} className="flex items-center gap-3.5">

                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg ${item.iconClass}`}>
                            {item.icon}
                          </span>

                          <div className="min-w-0">

                            <p className="text-xs font-semibold text-slate-900">
                              {item.label}
                            </p>

                            <p className="truncate text-xs text-slate-500">
                              {item.value}
                            </p>

                          </div>

                        </div>

                      ))}

                    </div>

                  </div>

                </section>


                {/* Skills Proficiency */}

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

                  <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3">

                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
                        <GiSkills />
                      </span>

                      <div>

                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                          Skills & Proficiency
                        </h2>

                        <p className="text-xs text-slate-500">
                          Core stack breakdown
                        </p>

                      </div>

                    </div>


                    <button
                      type="button"
                      className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 sm:text-sm"
                    >
                      Edit
                    </button>

                  </div>


                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">

                    {progressSkills.map((progress, index) => {

                      const cfg = LEVEL_CONFIG[progress.level] || LEVEL_CONFIG.Basic

                      const iconColor =
                        SKILL_ICON_COLORS[progress.skill] || "text-slate-700"

                      return (

                        <div
                          key={index}
                          className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition hover:border-slate-200 hover:bg-white"
                        >

                          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-xs ring-1 ring-slate-200/70 ${iconColor}`}>
                            {progress.icon}
                          </span>


                          <div className="min-w-0 flex-1">

                            <div className="flex items-center justify-between gap-2">

                              <h3 className="truncate text-sm font-semibold capitalize text-slate-900">
                                {progress.skill}
                              </h3>

                              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${cfg.badge}`}>
                                {progress.level}
                              </span>

                            </div>


                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">

                              <div className={`h-full rounded-full bg-blue-600 transition-all duration-300 ${cfg.width}`} />

                            </div>

                          </div>

                        </div>

                      )

                    })}

                  </div>

                </section>

              </div>


              {/* Right Column */}

              <div className="space-y-5 lg:col-span-5">


                {/* Resume Stats */}

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

                  <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3">

                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-600">
                        <GiProgression />
                      </span>

                      <div>

                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                          Resume Stats
                        </h2>

                        <p className="text-xs text-slate-500">
                          Performance snapshot
                        </p>

                      </div>

                    </div>


                    <button
                      type="button"
                      className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 sm:text-sm"
                    >
                      View all
                    </button>

                  </div>


                  <div className="mt-4 grid grid-cols-2 gap-3">

                    {resumes.map((resume, index) => (

                      <div
                        key={index}
                        className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-3.5 transition hover:border-blue-200 hover:bg-blue-50/30"
                      >

                        <div className="flex items-center justify-between">

                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100/80 text-lg text-blue-600">
                            {resume.icon}
                          </span>

                          <span className="text-xl font-bold tracking-tight text-slate-900">
                            {resume.total}
                          </span>

                        </div>


                        <p className="mt-2.5 text-xs font-semibold text-slate-600">
                          {resume.text}
                        </p>

                      </div>

                    ))}

                  </div>

                </section>


                {/* Recent Activity */}

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

                  <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3">

                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
                        <LuClock />
                      </span>

                      <div>

                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                          Recent Activity
                        </h2>

                        <p className="text-xs text-slate-500">
                          Latest workspace updates
                        </p>

                      </div>

                    </div>


                    <button
                      type="button"
                      className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 sm:text-sm"
                    >
                      View all
                    </button>

                  </div>


                  <div className="mt-4 space-y-3">

                    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">

                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />

                      <div className="text-xs">

                        <p className="font-semibold text-slate-800">
                          Profile UI & avatar sync ready
                        </p>

                        <p className="mt-0.5 text-slate-500">
                          Local preview and profile upload enabled
                        </p>

                      </div>

                    </div>


                    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">

                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />

                      <div className="text-xs">

                        <p className="font-semibold text-slate-800">
                          ATS score evaluated at 56%
                        </p>

                        <p className="mt-0.5 text-slate-500">
                          Across 3 active resume drafts
                        </p>

                      </div>

                    </div>

                  </div>

                </section>

              </div>

            </div>

          </div>

        </div>

      </div>

    </SidebarProvider>

  )

}

export default page
