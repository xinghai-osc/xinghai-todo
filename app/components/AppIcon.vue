<script setup lang="ts">
import type { Component } from 'vue'
import { Archive, ArrowDownUp, Bell, BookOpen, BriefcaseBusiness, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Copy, Ellipsis, Folder, House, Inbox, LayoutGrid, Link2, ListFilter, LockKeyhole, Menu, MoreHorizontal, Moon, PanelLeft, Plus, Search, Settings2, Share2, SlidersHorizontal, Sparkles, Sun, Tag, Trash2, UserRound, Users, X } from 'lucide-vue-next'

const props = withDefaults(defineProps<{ name: string; size?: number; strokeWidth?: number }>(), { size: 18, strokeWidth: 1.8 })

const icons: Record<string, Component> = {
  archive: Archive,
  arrow: ArrowDownUp,
  bell: Bell,
  book: BookOpen,
  briefcase: BriefcaseBusiness,
  calendar: CalendarDays,
  check: Check,
  circleCheck: CheckCircle2,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  help: CircleHelp,
  clock: Clock3,
  copy: Copy,
  ellipsis: Ellipsis,
  folder: Folder,
  house: House,
  inbox: Inbox,
  grid: LayoutGrid,
  link: Link2,
  filter: ListFilter,
  lock: LockKeyhole,
  menu: Menu,
  more: MoreHorizontal,
  moon: Moon,
  panel: PanelLeft,
  plus: Plus,
  search: Search,
  settings: Settings2,
  share: Share2,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  sun: Sun,
  tag: Tag,
  trash: Trash2,
  user: UserRound,
  users: Users,
  x: X,
}
</script>

<template>
  <component :is="icons[props.name] || Folder" :size="props.size" :stroke-width="props.strokeWidth" />
</template>
