<script setup lang="ts">
import { computed, type Component } from "vue";
import {
  ArrowTrendingUpIcon,
  BoltIcon,
  BookOpenIcon,
  BriefcaseIcon,
  ComputerDesktopIcon,
  EllipsisHorizontalIcon,
  FilmIcon,
  HeartIcon,
  HomeIcon,
  PlusIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  TagIcon,
  TruckIcon,
} from "@heroicons/vue/24/outline";
import type { Category } from "@/types";

const props = withDefaults(
  defineProps<{
    category: Category;
    size?: "sm" | "md" | "lg";
  }>(),
  { size: "md" },
);

const iconMap: Record<string, Component> = {
  cart: ShoppingCartIcon,
  home: HomeIcon,
  truck: TruckIcon,
  film: FilmIcon,
  heart: HeartIcon,
  book: BookOpenIcon,
  bag: ShoppingBagIcon,
  bolt: BoltIcon,
  dots: EllipsisHorizontalIcon,
  briefcase: BriefcaseIcon,
  laptop: ComputerDesktopIcon,
  "trending-up": ArrowTrendingUpIcon,
  plus: PlusIcon,
};

const icon = computed(() => iconMap[props.category.icon] ?? TagIcon);

const sizeClasses = computed(
  () =>
    ({
      sm: "size-8 rounded-lg",
      md: "size-9 rounded-lg",
      lg: "size-11 rounded-xl",
    })[props.size],
);

const iconClasses = computed(
  () =>
    ({
      sm: "size-4",
      md: "size-[18px]",
      lg: "size-5",
    })[props.size],
);
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center"
    :class="sizeClasses"
    :style="{ backgroundColor: `${category.color}1a`, color: category.color }"
    :title="category.name"
  >
    <component :is="icon" :class="iconClasses" />
  </span>
</template>
