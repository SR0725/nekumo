import React from 'react'
import type { Course } from '@shared/types'

type CourseListProps = {
  courses: Course[]
  onSelect: (course: Course) => void
  className?: string
}

export default function CourseList(props: CourseListProps): React.JSX.Element {
  const { courses, onSelect, className } = props

  return (
    <div className={`w-full max-w-5xl mx-auto mt-12 px-6 ${className ?? ''}`}>
      <div className="text-xl font-bold mb-4">課程列表</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {courses.map((c) => (
          <div
            key={c.title}
            className="bg-gray-900/60 border border-gray-800 rounded-xl overflow-hidden shadow hover:shadow-lg transition cursor-pointer"
            onClick={() => onSelect(c)}
          >
            <div className="h-40 bg-gray-800">
              <img src={c.image} alt={c.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
              <div className="text-lg font-semibold">{c.title}</div>
              <div className="text-sm text-gray-400 line-clamp-2 mt-1">{c.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}


