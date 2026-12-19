import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import CourseCard from './CourseCard';

const sampleCourse = {
  _id: 'course1',
  title: 'Full-Stack MERN Development',
  description: 'Build production apps with MongoDB, Express, React, and Node.',
  category: 'Web Development',
  instructor: 'Varun Singh Chauhan',
  duration: '8 Weeks',
  level: 'Intermediate',
  thumbnail: 'https://placehold.co/600x340',
  lessons: [{ _id: 'l1', title: 'Intro' }, { _id: 'l2', title: 'React' }]
};

describe('CourseCard Component', () => {
  it('renders course title, category, level, and lesson count', () => {
    render(<CourseCard course={sampleCourse} isEnrolled={false} />);
    expect(screen.getByText('Full-Stack MERN Development')).toBeInTheDocument();
    expect(screen.getByText('Web Development')).toBeInTheDocument();
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
    expect(screen.getByText(/2 Lessons/i)).toBeInTheDocument();
  });

  it('calls onEnroll when Enroll Now is clicked', async () => {
    const onEnroll = vi.fn();
    render(<CourseCard course={sampleCourse} isEnrolled={false} onEnroll={onEnroll} />);
    await userEvent.click(screen.getByRole('button', { name: /Enroll Now/i }));
    expect(onEnroll).toHaveBeenCalledWith('course1');
  });

  it('shows progress percentage when enrolled', () => {
    render(<CourseCard course={sampleCourse} isEnrolled={true} progress={60} />);
    expect(screen.getByRole('button', { name: /Continue \(60%\)/i })).toBeInTheDocument();
  });
});
