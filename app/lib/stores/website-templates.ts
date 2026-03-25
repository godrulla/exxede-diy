import type { FileTemplate, ProjectScaffoldOptions } from './enhanced-file-operations';

/**
 * Website Templates for popular site types
 */
export const WEBSITE_TEMPLATES: Record<string, FileTemplate> = {
  'social-media-website': {
    id: 'social-media-website',
    name: 'Social Media Website',
    description: 'Modern social networking platform with posts, profiles, and real-time features',
    files: [
      {
        path: 'package.json',
        content: `{
  "name": "{{projectName}}",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^18",
    "react-dom": "^18",
    "next": "14.0.4",
    "react-icons": "^4.12.0",
    "framer-motion": "^10.16.16",
    "emoji-picker-react": "^4.5.16"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.0.1",
    "postcss": "^8",
    "tailwindcss": "^3.3.0",
    "eslint": "^8",
    "eslint-config-next": "14.0.4"
  }
}`,
        template: true
      },
      {
        path: 'app/layout.tsx',
        content: `import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '{{projectName}} - Connect with the World',
  description: 'Share moments, connect with friends, and discover new communities',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>{children}</body>
    </html>
  )
}`,
        template: true
      },
      {
        path: 'app/page.tsx',
        content: `'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FiHome, FiSearch, FiUser, FiSettings, FiHeart, FiMessageCircle, 
  FiShare2, FiMoreHorizontal, FiPlus, FiBell, FiMoon, FiSun 
} from 'react-icons/fi'

interface Post {
  id: number
  user: {
    name: string
    username: string
    avatar: string
    verified: boolean
  }
  content: string
  image?: string
  likes: number
  comments: number
  shares: number
  timestamp: string
  liked: boolean
}

interface User {
  name: string
  username: string
  avatar: string
  bio: string
  followers: number
  following: number
  posts: number
}

const samplePosts: Post[] = [
  {
    id: 1,
    user: {
      name: 'Alex Johnson',
      username: 'alexj',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      verified: true
    },
    content: 'Just launched my new project! Excited to share it with the community 🚀',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500',
    likes: 124,
    comments: 23,
    shares: 8,
    timestamp: '2h',
    liked: false
  },
  {
    id: 2,
    user: {
      name: 'Sarah Chen',
      username: 'sarah_dev',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=150',
      verified: false
    },
    content: 'Beautiful sunset from my balcony tonight 🌅 Sometimes you need to pause and appreciate the little things.',
    image: 'https://images.unsplash.com/photo-1495954484750-af469f2f9be5?w=500',
    likes: 89,
    comments: 12,
    shares: 4,
    timestamp: '4h',
    liked: true
  },
  {
    id: 3,
    user: {
      name: 'Tech News',
      username: 'technews',
      avatar: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=150',
      verified: true
    },
    content: 'Breaking: New AI breakthrough promises to revolutionize software development. What are your thoughts on this?',
    likes: 256,
    comments: 67,
    shares: 34,
    timestamp: '6h',
    liked: false
  }
]

const currentUser: User = {
  name: 'John Doe',
  username: 'johndoe',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
  bio: 'Full-stack developer | Coffee enthusiast | Building the future one line at a time',
  followers: 1234,
  following: 567,
  posts: 89
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>(samplePosts)
  const [newPost, setNewPost] = useState('')
  const [darkMode, setDarkMode] = useState(true)
  const [activeTab, setActiveTab] = useState('home')
  const [notifications, setNotifications] = useState(3)

  const toggleLike = (postId: number) => {
    setPosts(prev => 
      prev.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              liked: !post.liked, 
              likes: post.liked ? post.likes - 1 : post.likes + 1 
            }
          : post
      )
    )
  }

  const createPost = () => {
    if (newPost.trim()) {
      const post: Post = {
        id: Date.now(),
        user: {
          name: currentUser.name,
          username: currentUser.username,
          avatar: currentUser.avatar,
          verified: false
        },
        content: newPost,
        likes: 0,
        comments: 0,
        shares: 0,
        timestamp: 'now',
        liked: false
      }
      setPosts([post, ...posts])
      setNewPost('')
    }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
        {/* Navigation Header */}
        <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                {{projectName}}
              </h1>
              <nav className="hidden md:flex space-x-6">
                <button 
                  onClick={() => setActiveTab('home')}
                  className={\`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors \${
                    activeTab === 'home' 
                      ? 'bg-blue-500 text-white' 
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                  }\`}
                >
                  <FiHome className="w-4 h-4" />
                  <span>Home</span>
                </button>
                <button className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <FiSearch className="w-4 h-4" />
                  <span>Explore</span>
                </button>
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              <button className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FiBell className="w-5 h-5" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                    {notifications}
                  </span>
                )}
              </button>
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
              </button>
              <img 
                src={currentUser.avatar} 
                alt="Profile" 
                className="w-8 h-8 rounded-full cursor-pointer"
              />
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Profile */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 sticky top-24">
              <div className="text-center">
                <img 
                  src={currentUser.avatar} 
                  alt="Profile" 
                  className="w-16 h-16 rounded-full mx-auto mb-4"
                />
                <h3 className="font-semibold text-lg">{currentUser.name}</h3>
                <p className="text-gray-500 dark:text-gray-400">@{currentUser.username}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">{currentUser.bio}</p>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mt-6 text-center">
                <div>
                  <div className="font-semibold">{currentUser.posts}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Posts</div>
                </div>
                <div>
                  <div className="font-semibold">{currentUser.followers}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Followers</div>
                </div>
                <div>
                  <div className="font-semibold">{currentUser.following}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Following</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-6">
            {/* Create Post */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
              <div className="flex space-x-4">
                <img 
                  src={currentUser.avatar} 
                  alt="Your avatar" 
                  className="w-12 h-12 rounded-full"
                />
                <div className="flex-1">
                  <textarea
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                    placeholder="What's on your mind?"
                    className="w-full bg-transparent resize-none outline-none placeholder-gray-500 dark:placeholder-gray-400"
                    rows={3}
                  />
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex space-x-4 text-gray-500 dark:text-gray-400">
                      <button className="hover:text-blue-500 transition-colors">📷</button>
                      <button className="hover:text-blue-500 transition-colors">🎥</button>
                      <button className="hover:text-blue-500 transition-colors">😊</button>
                    </div>
                    <button
                      onClick={createPost}
                      disabled={!newPost.trim()}
                      className="bg-blue-500 text-white px-6 py-2 rounded-full hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Post
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Posts Feed */}
            <div className="space-y-6">
              <AnimatePresence>
                {posts.map(post => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
                  >
                    {/* Post Header */}
                    <div className="p-6 pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={post.user.avatar} 
                            alt={post.user.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <div className="flex items-center space-x-1">
                              <span className="font-semibold">{post.user.name}</span>
                              {post.user.verified && (
                                <span className="text-blue-500">✓</span>
                              )}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              @{post.user.username} · {post.timestamp}
                            </div>
                          </div>
                        </div>
                        <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                          <FiMoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Post Content */}
                    <div className="px-6 pb-4">
                      <p className="text-gray-900 dark:text-white leading-relaxed">{post.content}</p>
                    </div>

                    {/* Post Image */}
                    {post.image && (
                      <div className="px-6 pb-4">
                        <img 
                          src={post.image} 
                          alt="Post content"
                          className="w-full rounded-lg max-h-96 object-cover"
                        />
                      </div>
                    )}

                    {/* Post Actions */}
                    <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => toggleLike(post.id)}
                          className={\`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors \${
                            post.liked 
                              ? 'text-red-500 bg-red-50 dark:bg-red-900/20' 
                              : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                          }\`}
                        >
                          <FiHeart className={\`w-4 h-4 \${post.liked ? 'fill-current' : ''}\`} />
                          <span className="text-sm">{post.likes}</span>
                        </button>
                        <button className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                          <FiMessageCircle className="w-4 h-4" />
                          <span className="text-sm">{post.comments}</span>
                        </button>
                        <button className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                          <FiShare2 className="w-4 h-4" />
                          <span className="text-sm">{post.shares}</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Sidebar - Trending */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 sticky top-24">
              <h3 className="font-semibold text-lg mb-4">Trending Topics</h3>
              <div className="space-y-3">
                {['#WebDevelopment', '#AI', '#React', '#NextJS', '#TechNews'].map((tag, index) => (
                  <div key={index} className="flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded-lg cursor-pointer transition-colors">
                    <span className="text-blue-500 font-medium">{tag}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{Math.floor(Math.random() * 50) + 10}k posts</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-8">
                <h3 className="font-semibold text-lg mb-4">Suggested for you</h3>
                <div className="space-y-4">
                  {[
                    { name: 'React Community', handle: 'reactcommunity', avatar: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=150' },
                    { name: 'Design Inspiration', handle: 'designinspire', avatar: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=150' }
                  ].map((suggestion, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <img 
                        src={suggestion.avatar} 
                        alt={suggestion.name}
                        className="w-10 h-10 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-sm">{suggestion.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">@{suggestion.handle}</div>
                      </div>
                      <button className="text-blue-500 text-sm font-medium hover:underline">
                        Follow
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}`,
        template: true
      },
      {
        path: 'app/globals.css',
        content: `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 0, 0, 0;
  --background-start-rgb: 214, 219, 220;
  --background-end-rgb: 255, 255, 255;
}

@media (prefers-color-scheme: dark) {
  :root {
    --foreground-rgb: 255, 255, 255;
    --background-start-rgb: 0, 0, 0;
    --background-end-rgb: 0, 0, 0;
  }
}

body {
  color: rgb(var(--foreground-rgb));
  background: linear-gradient(
      to bottom,
      transparent,
      rgb(var(--background-end-rgb))
    )
    rgb(var(--background-start-rgb));
}

.fill-current {
  fill: currentColor;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.8);
}`
      },
      {
        path: 'tailwind.config.ts',
        content: `import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
export default config`
      },
      {
        path: 'next.config.js',
        content: `/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['images.unsplash.com'],
  },
}

module.exports = nextConfig`
      }
    ],
    dependencies: [
      'next',
      'react',
      'react-dom',
      'typescript',
      '@types/node',
      '@types/react',
      '@types/react-dom',
      'tailwindcss',
      'react-icons',
      'framer-motion',
      'emoji-picker-react',
    ],
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
    },
  },

  'blog-website': {
    id: 'blog-website',
    name: 'Blog Website',
    description: 'Minimalist blog with featured posts, newsletter signup, and social sharing',
    files: [
      {
        path: 'package.json',
        content: `{
  "name": "{{projectName}}",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^18",
    "react-dom": "^18",
    "next": "14.0.4",
    "react-icons": "^4.12.0",
    "framer-motion": "^10.16.16"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.0.1",
    "postcss": "^8",
    "tailwindcss": "^3.3.0",
    "eslint": "^8",
    "eslint-config-next": "14.0.4"
  }
}`,
        template: true
      },
      {
        path: 'app/layout.tsx',
        content: `import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  title: '{{projectName}} - Thoughts & Ideas',
  description: 'A minimalist blog sharing insights, stories, and perspectives',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={\`\${inter.variable} \${playfair.variable}\`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}`,
        template: true
      },
      {
        path: 'app/page.tsx',
        content: `'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  FiTwitter, FiFacebook, FiLinkedin, FiMail, FiCalendar, 
  FiUser, FiTag, FiArrowRight, FiSearch, FiBookmark 
} from 'react-icons/fi'

interface BlogPost {
  id: number
  title: string
  excerpt: string
  content: string
  author: {
    name: string
    avatar: string
    bio: string
  }
  publishedAt: string
  readTime: number
  tags: string[]
  featured: boolean
  image: string
  category: string
}

const samplePosts: BlogPost[] = [
  {
    id: 1,
    title: 'The Art of Minimalist Web Design',
    excerpt: 'Exploring how less can be more in modern web development, and why simplicity often leads to better user experiences.',
    content: 'Full article content...',
    author: {
      name: 'Sarah Johnson',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=150',
      bio: 'UI/UX Designer with 8+ years of experience'
    },
    publishedAt: '2024-01-15',
    readTime: 8,
    tags: ['Design', 'Web Development', 'UX'],
    featured: true,
    image: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800',
    category: 'Design'
  },
  {
    id: 2,
    title: 'Building Scalable React Applications',
    excerpt: 'Best practices and patterns for creating React apps that can grow with your business needs.',
    content: 'Full article content...',
    author: {
      name: 'Alex Chen',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      bio: 'Senior Frontend Developer at Tech Corp'
    },
    publishedAt: '2024-01-12',
    readTime: 12,
    tags: ['React', 'JavaScript', 'Architecture'],
    featured: true,
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
    category: 'Development'
  },
  {
    id: 3,
    title: 'The Future of AI in Web Development',
    excerpt: 'How artificial intelligence is transforming the way we build and interact with web applications.',
    content: 'Full article content...',
    author: {
      name: 'Dr. Emily Rodriguez',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      bio: 'AI Researcher and Tech Writer'
    },
    publishedAt: '2024-01-10',
    readTime: 10,
    tags: ['AI', 'Technology', 'Future'],
    featured: false,
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    category: 'Technology'
  },
  {
    id: 4,
    title: 'Remote Work: Lessons from 2023',
    excerpt: 'Insights and strategies for building effective remote teams and maintaining productivity.',
    content: 'Full article content...',
    author: {
      name: 'Marcus Thompson',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      bio: 'Team Lead and Remote Work Advocate'
    },
    publishedAt: '2024-01-08',
    readTime: 6,
    tags: ['Remote Work', 'Productivity', 'Leadership'],
    featured: false,
    image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800',
    category: 'Lifestyle'
  }
]

export default function Home() {
  const [email, setEmail] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const featuredPosts = samplePosts.filter(post => post.featured)
  const recentPosts = samplePosts.filter(post => !post.featured)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleNewsletterSignup = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      alert('Thank you for subscribing!')
      setEmail('')
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-serif font-bold text-gray-900">{{projectName}}</h1>
          
          {/* Search */}
          <div className="hidden md:flex items-center space-x-6">
            <div className="relative">
              <FiSearch className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <nav className="flex space-x-6">
              <a href="#" className="text-gray-700 hover:text-gray-900 transition-colors">About</a>
              <a href="#" className="text-gray-700 hover:text-gray-900 transition-colors">Contact</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-serif font-bold text-gray-900 mb-6"
          >
            Thoughts & Ideas
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed"
          >
            A collection of insights, stories, and perspectives on design, technology, and life.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex justify-center space-x-4"
          >
            <FiTwitter className="w-6 h-6 text-gray-400 hover:text-blue-500 cursor-pointer transition-colors" />
            <FiFacebook className="w-6 h-6 text-gray-400 hover:text-blue-600 cursor-pointer transition-colors" />
            <FiLinkedin className="w-6 h-6 text-gray-400 hover:text-blue-700 cursor-pointer transition-colors" />
          </motion.div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Content */}
        <main className="lg:col-span-8">
          {/* Featured Posts */}
          <section className="mb-16">
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-8">Featured Articles</h3>
            <div className="space-y-8">
              {featuredPosts.map(post => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div className="md:flex">
                    <div className="md:w-1/3">
                      <img 
                        src={post.image} 
                        alt={post.title}
                        className="w-full h-48 md:h-full object-cover"
                      />
                    </div>
                    <div className="md:w-2/3 p-8">
                      <div className="flex items-center space-x-4 mb-4">
                        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                          {post.category}
                        </span>
                        <div className="flex items-center text-gray-500 text-sm">
                          <FiCalendar className="w-4 h-4 mr-1" />
                          {formatDate(post.publishedAt)}
                        </div>
                        <div className="text-gray-500 text-sm">
                          {post.readTime} min read
                        </div>
                      </div>
                      
                      <h4 className="text-2xl font-serif font-bold text-gray-900 mb-3">
                        {post.title}
                      </h4>
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {post.excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={post.author.avatar} 
                            alt={post.author.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <div className="font-medium text-gray-900">{post.author.name}</div>
                            <div className="text-sm text-gray-500">{post.author.bio}</div>
                          </div>
                        </div>
                        <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium">
                          <span>Read More</span>
                          <FiArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>

          {/* Recent Posts */}
          <section>
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-8">Recent Articles</h3>
            <div className="grid md:grid-cols-2 gap-8">
              {recentPosts.map(post => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <div className="flex items-center space-x-4 mb-3">
                      <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
                        {post.category}
                      </span>
                      <div className="text-gray-500 text-sm">
                        {post.readTime} min read
                      </div>
                    </div>
                    
                    <h4 className="text-lg font-serif font-bold text-gray-900 mb-2">
                      {post.title}
                    </h4>
                    <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <img 
                          src={post.author.avatar} 
                          alt={post.author.name}
                          className="w-6 h-6 rounded-full"
                        />
                        <span className="text-sm text-gray-700">{post.author.name}</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDate(post.publishedAt)}
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>
        </main>

        {/* Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-8">
            {/* Newsletter Signup */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6">
              <h4 className="text-lg font-serif font-bold text-gray-900 mb-3">
                Stay Updated
              </h4>
              <p className="text-gray-600 mb-4 text-sm">
                Get the latest articles delivered straight to your inbox.
              </p>
              <form onSubmit={handleNewsletterSignup} className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Subscribe
                </button>
              </form>
            </div>

            {/* Popular Tags */}
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <h4 className="text-lg font-serif font-bold text-gray-900 mb-4">
                Popular Tags
              </h4>
              <div className="flex flex-wrap gap-2">
                {['Design', 'React', 'JavaScript', 'UX', 'Technology', 'AI', 'Remote Work'].map(tag => (
                  <button
                    key={tag}
                    className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-200 transition-colors"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* About */}
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <h4 className="text-lg font-serif font-bold text-gray-900 mb-4">
                About {{projectName}}
              </h4>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                A space for sharing insights and experiences in design, technology, and life. 
                Join our community of thinkers and creators.
              </p>
              <div className="flex space-x-3">
                <FiTwitter className="w-5 h-5 text-gray-400 hover:text-blue-500 cursor-pointer transition-colors" />
                <FiFacebook className="w-5 h-5 text-gray-400 hover:text-blue-600 cursor-pointer transition-colors" />
                <FiLinkedin className="w-5 h-5 text-gray-400 hover:text-blue-700 cursor-pointer transition-colors" />
                <FiMail className="w-5 h-5 text-gray-400 hover:text-gray-600 cursor-pointer transition-colors" />
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 py-12 mt-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h3 className="text-2xl font-serif font-bold text-gray-900 mb-4">{{projectName}}</h3>
          <p className="text-gray-600 mb-6">
            Sharing stories, insights, and ideas that matter.
          </p>
          <div className="flex justify-center space-x-6 text-gray-500">
            <a href="#" className="hover:text-gray-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gray-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-gray-900 transition-colors">Contact</a>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-gray-500 text-sm">
              &copy; 2024 {{projectName}}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}`,
        template: true
      },
      {
        path: 'app/globals.css',
        content: `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --font-inter: 'Inter', sans-serif;
  --font-playfair: 'Playfair Display', serif;
}

body {
  font-family: var(--font-inter);
}

.font-serif {
  font-family: var(--font-playfair);
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.8);
}

/* Typography improvements */
.leading-relaxed {
  line-height: 1.75;
}

/* Smooth transitions */
* {
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}`
      },
      {
        path: 'tailwind.config.ts',
        content: `import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        serif: ['var(--font-playfair)', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: '#374151',
            lineHeight: '1.75',
          },
        },
      },
    },
  },
  plugins: [],
}
export default config`
      },
      {
        path: 'next.config.js',
        content: `/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['images.unsplash.com'],
  },
}

module.exports = nextConfig`
      }
    ],
    dependencies: [
      'next',
      'react',
      'react-dom',
      'typescript',
      '@types/node',
      '@types/react',
      '@types/react-dom',
      'tailwindcss',
      'react-icons',
      'framer-motion',
    ],
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
    },
  },
};

/**
 * Process template variables in content
 */
export function processWebsiteTemplate(content: string, variables: Record<string, string>): string {
  let processed = content;
  
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processed = processed.replace(regex, value);
  });
  
  return processed;
}

/**
 * Get available website templates
 */
export function getAvailableWebsiteTemplates(): Array<{
  id: string;
  name: string;
  description: string;
}> {
  return Object.values(WEBSITE_TEMPLATES).map(template => ({
    id: template.id,
    name: template.name,
    description: template.description,
  }));
}

/**
 * Get a specific website template by ID
 */
export function getWebsiteTemplate(templateId: string): FileTemplate | undefined {
  return WEBSITE_TEMPLATES[templateId];
}

/**
 * Create a website project from template
 */
export function createWebsiteFromTemplate(
  templateId: string, 
  options: ProjectScaffoldOptions
): Array<{ path: string; content: string }> {
  const template = getWebsiteTemplate(templateId);
  
  if (!template) {
    throw new Error(`Website template '${templateId}' not found`);
  }

  const variables = {
    projectName: options.projectName,
    ...options.customVariables,
  };

  return template.files.map(file => ({
    path: file.path,
    content: file.template ? processWebsiteTemplate(file.content, variables) : file.content,
  }));
}