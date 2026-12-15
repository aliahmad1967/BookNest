import { render, screen } from '@testing-library/react';
import { BookOpen } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from '@/components/common/empty-state';

describe('EmptyState', () => {
  it('renders honest empty copy and an action in RTL', () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <EmptyState
          icon={BookOpen}
          title="لا كتاب قيد القراءة"
          description="عندما تبدأ بقراءة كتاب، سيظهر هنا مع نسبة تقدّمك."
          action={<button type="button">اكتشف الكتب</button>}
        />
      </div>,
    );

    expect(screen.getByText('لا كتاب قيد القراءة')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'اكتشف الكتب' })).toBeInTheDocument();
    expect(container.querySelector('[dir="rtl"]')).not.toBeNull();
  });

  it('does not ship physical text alignment classes', () => {
    const { container } = render(
      <EmptyState icon={BookOpen} title="Empty" description="Nothing here yet" />,
    );

    expect(container.innerHTML).not.toMatch(/\btext-(left|right)\b/);
    expect(container.innerHTML).not.toMatch(/\b(ml|mr|pl|pr)-/);
  });
});
