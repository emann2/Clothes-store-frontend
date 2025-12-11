// src/app/features/admin/testimonials-admin/testimonials-admin.component.ts

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TestimonialService } from '../../core/services/testimonel';
import { ITestimonial } from '../../core/models/testimonel';

@Component({
  selector: 'app-testimonel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './testimonel.html',
  styleUrls: ['./testimonel.css']
})
export class Testimonel implements OnInit {
  private testimonialService = inject(TestimonialService);

  testimonials: ITestimonial[] = [];
  filteredTestimonials: ITestimonial[] = [];
  loading = false;
  error: string | null = null;

  // Filters
  filterStatus: 'all' | 'approved' | 'pending' = 'all';
  searchQuery = '';
  selectedTestimonials: Set<string> = new Set();

  // Stats
  stats = {
    total: 0,
    approved: 0,
    pending: 0,
    averageRating: 0
  };

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 0;

  ngOnInit(): void {
    this.loadAllTestimonials();
    this.loadStats();
  }

  loadAllTestimonials(): void {
    this.loading = true;
    this.error = null;

    // For admin, we need to modify the service to get ALL testimonials (approved + pending)
    // Or create a new admin-specific endpoint
    this.testimonialService.getAllTestimonials({ limit: 100 }).subscribe({
      next: (response) => {
        if (response.success && Array.isArray(response.data)) {
          this.testimonials = response.data;
          this.applyFilters();
          this.calculateStats();
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading testimonials:', err);
        this.error = 'Failed to load testimonials';
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    this.testimonialService.getStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.stats = {
            total: response.data.overview.totalTestimonials || 0,
            approved: response.data.overview.approvedTestimonials || 0,
            pending: response.data.overview.pendingTestimonials || 0,
            averageRating: response.data.overview.averageRating || 0
          };
        }
      },
      error: (err) => console.error('Error loading stats:', err)
    });
  }

  calculateStats(): void {
    this.stats.total = this.testimonials.length;
    this.stats.approved = this.testimonials.filter(t => t.isApproved).length;
    this.stats.pending = this.testimonials.filter(t => !t.isApproved).length;

    const totalRating = this.testimonials.reduce((sum, t) => sum + t.rating, 0);
    this.stats.averageRating = this.testimonials.length > 0
      ? totalRating / this.testimonials.length
      : 0;
  }

  applyFilters(): void {
    let filtered = [...this.testimonials];

    // Filter by status
    if (this.filterStatus === 'approved') {
      filtered = filtered.filter(t => t.isApproved);
    } else if (this.filterStatus === 'pending') {
      filtered = filtered.filter(t => !t.isApproved);
    }

    // Search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.fullName.toLowerCase().includes(query) ||
        t.email.toLowerCase().includes(query) ||
        t.review.toLowerCase().includes(query)
      );
    }

    this.filteredTestimonials = filtered;
    this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onSearch(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  // Pagination
  get paginatedTestimonials(): ITestimonial[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredTestimonials.slice(start, end);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // Selection
  toggleSelectAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.paginatedTestimonials.forEach(t => this.selectedTestimonials.add(t._id));
    } else {
      this.selectedTestimonials.clear();
    }
  }

  toggleSelect(id: string): void {
    if (this.selectedTestimonials.has(id)) {
      this.selectedTestimonials.delete(id);
    } else {
      this.selectedTestimonials.add(id);
    }
  }

  isSelected(id: string): boolean {
    return this.selectedTestimonials.has(id);
  }

  // Actions
  approveTestimonial(id: string, event: Event): void {
    event.stopPropagation();

    if (!confirm('Are you sure you want to approve this testimonial?')) {
      return;
    }

    this.testimonialService.approveTestimonial(id).subscribe({
      next: (response) => {
        if (response.success) {
          const testimonial = this.testimonials.find(t => t._id === id);
          if (testimonial) {
            testimonial.isApproved = true;
          }
          this.applyFilters();
          this.calculateStats();
          alert('Testimonial approved successfully!');
        }
      },
      error: (err) => {
        console.error('Error approving testimonial:', err);
        alert('Failed to approve testimonial');
      }
    });
  }

  toggleFeatured(id: string, event: Event): void {
    event.stopPropagation();

    this.testimonialService.toggleFeatured(id).subscribe({
      next: (response) => {
        if (response.success) {
          const testimonial = this.testimonials.find(t => t._id === id);
          if (testimonial) {
            testimonial.isFeatured = !testimonial.isFeatured;
          }
          this.applyFilters();
          alert(`Testimonial ${testimonial?.isFeatured ? 'featured' : 'unfeatured'} successfully!`);
        }
      },
      error: (err) => {
        console.error('Error toggling featured:', err);
        alert('Failed to update testimonial');
      }
    });
  }

  deleteTestimonial(id: string, event: Event): void {
    event.stopPropagation();

    if (!confirm('Are you sure you want to delete this testimonial?')) {
      return;
    }

    this.testimonialService.deleteTestimonial(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.testimonials = this.testimonials.filter(t => t._id !== id);
          this.applyFilters();
          this.calculateStats();
          alert('Testimonial deleted successfully!');
        }
      },
      error: (err) => {
        console.error('Error deleting testimonial:', err);
        alert('Failed to delete testimonial');
      }
    });
  }

  // Helpers
  getStars(rating: number): { filled: boolean }[] {
    return Array(5).fill(0).map((_, index) => ({
      filled: index < rating
    }));
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
}
