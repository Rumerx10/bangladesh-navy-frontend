"use client";

import { courses } from "@/src/data/skillCourses";
import { useState } from "react";
import { CourseCategory } from "./types";
import CourseCard from "./CourseCard";
import Container from "@/src/components/shared/Container";

const ALL = "All";

const availableCategories = [
  ALL,
  ...Array.from(new Set(courses.map((c) => c.category))),
] as (typeof ALL | CourseCategory)[];

const SkillCourseList = () => {
  const [activeCategory, setActiveCategory] = useState<
    typeof ALL | CourseCategory
  >(ALL);

  const filtered =
    activeCategory === ALL
      ? courses
      : courses.filter((c) => c.category === activeCategory);

  return (
    <section id="courses" className="py-20 lg:py-32">
      <Container>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="text-section-title font-bold text-pBlue mb-3">
              Available Courses
            </h2>
            <p className="text-secondary-foreground max-w-xl">
              Choose from our selection of professional maritime certifications
              designed for naval personnel and maritime professionals.
            </p>
          </div>
          <span className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-bold text-pBlue">{filtered.length}</span> of{" "}
            {courses.length} courses
          </span>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-10">
          {availableCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                activeCategory === cat
                  ? "bg-brand-blue text-white shadow-sm"
                  : "bg-light-dark text-secondary-foreground hover:bg-light-silver hover:text-liteBlue"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-20">
            No courses found in this category.
          </p>
        )}
      </Container>
    </section>
  );
};

export default SkillCourseList;
