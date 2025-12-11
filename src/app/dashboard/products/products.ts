// src/app/features/products/products.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { ProductsService } from '../../core/services/products';
import { IProduct } from '../../core/models/products';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './products.html',
  styleUrls: ['./products.css'],
})
export class Products implements OnInit {
  private fb = inject(FormBuilder);
  private productsService = inject(ProductsService);

  products: IProduct[] = [];
  filteredProducts: IProduct[] = [];

  loading = false;
  error: string | null = null;
  searchTerm = '';

  productForm!: FormGroup;
  isEditMode = false;
  editingId: string | null = null;
  showModal = false;

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  ngOnInit(): void {
    this.initForm();
    this.loadProducts();
  }

  private initForm(): void {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      slug: ['', [Validators.required]],
      categoryName: ['', [Validators.required]],
      subcategoryName: [''],
    });
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;

    this.productsService.getAllProducts().subscribe({
      next: (res) => {
        this.products = res.data;
        this.filteredProducts = res.data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load products';
        this.loading = false;
        console.error(err);
      },
    });
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value.toLowerCase();
    this.applyFilter();
  }

  private applyFilter(): void {
    this.filteredProducts = this.products.filter(
      (p) =>
        p.name.toLowerCase().includes(this.searchTerm) ||
        p.slug.toLowerCase().includes(this.searchTerm)
    );
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.editingId = null;
    this.productForm.reset({ price: 0, stock: 0 });
    this.selectedFile = null;
    this.imagePreview = null;
    this.showModal = true;
  }

  openEditModal(product: IProduct): void {
    this.isEditMode = true;
    this.editingId = product._id;
    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      slug: product.slug,
      categoryName: product.category ?? '',
      subcategoryName: product.subcategory ?? '',
    });
    this.imagePreview = product.imgURL ?? null;
    this.selectedFile = null;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.productForm.reset();
    this.selectedFile = null;
    this.imagePreview = null;
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  submitForm(): void {
    console.log('submitForm called');
    console.log('Form valid:', this.productForm.valid);
    console.log('Form value:', this.productForm.value);

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      console.log('Form is invalid');
      return;
    }

    const formData = new FormData();
    const values = this.productForm.value;

    formData.append('name', values.name);
    formData.append('description', values.description ?? '');
    formData.append('price', values.price.toString());
    formData.append('stock', values.stock.toString());
    formData.append('slug', values.slug);
    formData.append('categoryName', values.categoryName);
    formData.append('subcategoryName', values.subcategoryName ?? '');

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
      console.log('Image attached:', this.selectedFile.name);
    }

    console.log('Sending request...');

    if (this.isEditMode && this.editingId) {
      this.productsService.updateProduct(this.editingId, formData).subscribe({
        next: (res) => {
          console.log('Update success:', res);
          this.loadProducts();
          this.closeModal();
        },
        error: (err) => {
          console.error('Update error:', err);
          alert('Failed to update product: ' + err.error?.message);
        },
      });
    } else {
      this.productsService.addProduct(formData).subscribe({
        next: (res) => {
          console.log('Add success:', res);
          this.loadProducts();
          this.closeModal();
        },
        error: (err) => {
          console.error('Add error:', err);
          alert('Failed to add product: ' + err.error?.message);
        },
      });
    }
  }

  onDelete(product: IProduct): void {
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      this.productsService.deleteProduct(product._id).subscribe({
        next: () => {
          console.log('Delete success');
          this.loadProducts();
        },
        error: (err) => {
          console.error('Delete error', err);
          alert('Failed to delete product');
        },
      });
    }
  }

  // حساب عدد الـ Low Stock Items
  get lowStockCount(): number {
    return this.products.filter(p => p.stock < 5).length;
  }

  // حساب عدد الـ Out of Stock
  get outOfStockCount(): number {
    return this.products.filter(p => p.stock === 0).length;
  }

  // الـ function اللي عندك خليها كده
  getStockClass(stock: number): string {
    if (stock === 0) return 'stock-out';
    if (stock < 5) return 'stock-low';
    if (stock <= 20) return 'stock-medium';
    return 'stock-high';
  }

  // عرض الـ Stock text
  getStockText(stock: number): string {
    if (stock === 0) return 'Out of Stock';
    return stock.toString();
  }
}
