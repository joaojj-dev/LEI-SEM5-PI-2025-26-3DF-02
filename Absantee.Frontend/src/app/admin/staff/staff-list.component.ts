import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { StaffService } from './staff.service';
import { Staff } from './staff.model';
import { FormsModule } from '@angular/forms';
import { StaffFormComponent } from './staff-form.component';
import { AuthService } from '../../auth/auth.service';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';
import { HasRoleDirective } from '../../auth/has-role.directive';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule, FormsModule, StaffFormComponent, TranslateModule, HasRoleDirective],
  templateUrl: './staff-list.component.html',
  styleUrls: ['./staff-list.component.css']
})
export class StaffListComponent implements OnInit, AfterViewInit, OnDestroy {
  showFilters = false;
  items: Staff[] = [];
  readonly weekdays = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' }
  ];

  loading = false;
  errorMessage = '';
  // search filters matched to backend StaffController.Search query params
  searchId = '';
  searchName = '';
  searchStatus = '';
  searchQualification = '';
  editingModel: Staff | null = null;
  sortState: SortState<Staff> = { field: 'id', direction: 'asc' };

  // create panel
  showCreatePanel = false;
  createModel: Partial<Staff> = { mecanographicNumber: '', shortName: '', email: '', phone: '', qualificationIds: [], operationalWindow: null, status: 'available', organizationId: undefined } as any;
  createLoading = false;
  createError: string | null = null;
  createSuccess: string | null = null;
  createScheduleDayOff: Record<string, boolean> = {};

  deactivatingIds: Set<number> = new Set<number>();
  selectedSchedule: any = null;
  selectedScheduleDisplay: Record<string, string | string[]> | null = null;
  showRawSchedule = false;
  selectedScheduleOwnerKey: string | null = null;

  qualifications: Array<{ id: number; code: string; name: string }> = [];
  filteredQualifications: Array<{ id: number; code: string; name: string }> = [];

  editingQualificationIds: number[] = [];
  selectedQualificationIdsForCreate: number[] = [];
  editingScheduleDayOff: Record<string, boolean> = {};
  editingFieldErrors: Record<string,string> = {};

  // Map qualification name to id only
  private mapNamesToUniqueIds(names: string[] | undefined): number[] {
    const out: number[] = [];
    if (!names || !Array.isArray(names) || !this.qualifications || !this.qualifications.length) return out;
    const counts: Record<string, number> = {};
    for (const n of names) { counts[n] = (counts[n] || 0) + 1; }
    for (const name of Object.keys(counts)) {
      const matchList = this.qualifications.filter(q => q.name === name);
      const needed = counts[name] || 0;
      if (!matchList.length) {
        console.warn('[StaffList] No qualification matched name:', name);
        continue;
      }
      const take = Math.min(needed, matchList.length);
      for (let i = 0; i < take; i++) out.push(matchList[i].id);
    }
    return Array.from(new Set(out));
  }

  // Used by template to show a warning when backend didn't return qualificationIds
  get qualificationAutoSelectMissing(): boolean {
    if (!this.editingModel) return false;
    const anyModel: any = this.editingModel as any;
    const hasNames = Array.isArray(anyModel.qualificationNames) && anyModel.qualificationNames.length > 0;
    const hasIds = Array.isArray(anyModel.qualificationIds) && anyModel.qualificationIds.length > 0;
    return hasNames && !hasIds;
  }

  private normalizeQualificationIds(raw: any[] | undefined): number[] {
    const out: number[] = [];
    if (!raw || !Array.isArray(raw)) return out;
    for (const v of raw) {
      if (typeof v === 'number' && !isNaN(v)) {
        out.push(v);
        continue;
      }
      if (typeof v === 'string') {
        const n = Number(v);
        if (!isNaN(n)) { out.push(n); continue; }
        // not numeric -> treat as code, try to find matching qualification
        const match = this.qualifications.find(q => String(q.code) === v || q.code === v);
        if (match) { out.push(match.id); continue; }
        // also try matching by numeric substring if any
        const parsed = parseInt(v, 10);
        if (!isNaN(parsed)) { out.push(parsed); continue; }
        console.warn('[StaffList] Could not normalize qualification identifier:', v);
      }
    }
    // deduplicate and return
    return Array.from(new Set(out));
  }

  constructor(private svc: StaffService, private authService: AuthService) {}

  @ViewChild('tableWrap', { static: false }) tableWrapRef?: ElementRef<HTMLDivElement>;

  ngOnInit(): void {
    // Wait for authentication before calling protected endpoints
    if (this.authService.isAuthenticated()) {
      this.load();
      this.svc.getQualifications().subscribe({ next: (data) => { this.qualifications = data || []; this.filteredQualifications = [...this.qualifications]; }, error: (err) => { console.error('Failed to load qualifications', err); } });
    } else {
      const sub = this.authService.isAuthenticated$.subscribe(isAuth => {
        if (isAuth) {
          this.load();
          this.svc.getQualifications().subscribe({ next: (data) => { this.qualifications = data || []; this.filteredQualifications = [...this.qualifications]; }, error: (err) => { console.error('Failed to load qualifications', err); } });
          sub.unsubscribe();
        }
      });
    }
  }

  ngAfterViewInit(): void {
    const el = this.tableWrapRef?.nativeElement;
    if (!el) return;
    el.addEventListener('wheel', this.onWheel, { passive: false });
  }

  ngOnDestroy(): void {
    const el = this.tableWrapRef?.nativeElement;
    if (el) el.removeEventListener('wheel', this.onWheel as any);
  }

  private onWheel = (ev: WheelEvent) => {
    const el = this.tableWrapRef?.nativeElement;
    if (!el) return;
    // If the table has horizontal overflow, prefer horizontal scroll when vertical wheel used
    const canScrollX = el.scrollWidth > el.clientWidth;
    if (!canScrollX) return;
    // If user scrolls vertically or horizontally, translate vertical delta to horizontal scroll
    if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) {
      ev.preventDefault();
      el.scrollLeft += ev.deltaY;
    }
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    const filters: any = {};
    if (this.searchId) filters.id = this.searchId;
    if (this.searchName) filters.name = this.searchName;
    if (this.searchStatus) filters.status = this.searchStatus;
    if (this.searchQualification) filters.qualification = this.searchQualification;
    this.svc.list(Object.keys(filters).length ? filters : undefined).subscribe(res => {
      if (!Array.isArray(res)) {
        this.errorMessage = 'Unexpected response from server';
        this.items = [];
        this.loading = false;
        return;
      }
      // keep a stable, predictable order with current sort
      this.items = sortList(res, this.sortState);
      this.loading = false;
    }, err => { this.loading = false; const serverErr = err?.error; this.errorMessage = typeof serverErr === 'string' ? serverErr : (serverErr ? JSON.stringify(serverErr) : err?.message || 'Failed to load staff'); console.error('Load error', err); });
  }

  edit(item: Staff): void {
    if (!item.id && typeof item.id !== 'number') return;
    this.editingFieldErrors = {}; // clear previous field errors
    // ensure qualifications are loaded/cached before fetching full item
    this.svc.getQualifications().subscribe({ next: () => {
        this.svc.get(Number(item.id)).subscribe(full => {
          const fany = full as any;
          this.editingModel = { ...fany } as any;
          if (fany.qualificationIds && Array.isArray(fany.qualificationIds)) {
            this.editingQualificationIds = this.normalizeQualificationIds(fany.qualificationIds as any[]);
          } else if (fany.qualificationNames && Array.isArray(fany.qualificationNames)) {
            // map names to ids only when mapping is unambiguous
            this.editingQualificationIds = this.mapNamesToUniqueIds(fany.qualificationNames as string[]);
          } else {
            this.editingQualificationIds = [];
          }
          this.editingScheduleDayOff = {};
          this.populateInlineScheduleFields(this.editingModel as any);
        }, () => {
          const iany = item as any;
          this.editingModel = { ...iany } as any;
          // item may not include qualificationIds; fallback to names
          if (iany.qualificationIds && Array.isArray(iany.qualificationIds)) {
            this.editingQualificationIds = this.normalizeQualificationIds(iany.qualificationIds as any[]);
          } else if (iany.qualificationNames && Array.isArray(iany.qualificationNames)) {
            this.editingQualificationIds = this.mapNamesToUniqueIds(iany.qualificationNames as string[]);
          } else {
            this.editingQualificationIds = [];
          }
          this.editingScheduleDayOff = {};
          this.populateInlineScheduleFields(this.editingModel as any);
        });
      }, error: () => {
        // if qualifications failed to load, at least fetch the full item
        this.svc.get(Number(item.id)).subscribe(full => {
          const fany = full as any;
          this.editingModel = { ...fany } as any;
          if (fany.qualificationIds && Array.isArray(fany.qualificationIds)) {
            this.editingQualificationIds = this.normalizeQualificationIds(fany.qualificationIds as any[]);
          } else if (fany.qualificationNames && Array.isArray(fany.qualificationNames)) {
            this.editingQualificationIds = this.mapNamesToUniqueIds(fany.qualificationNames as string[]);
          } else {
            this.editingQualificationIds = [];
          }
          this.editingScheduleDayOff = {};
          this.populateInlineScheduleFields(this.editingModel as any);
        });
      }});
  }

  setSort(field: keyof Staff): void {
    this.sortState = toggleSort(this.sortState, field);
    this.items = sortList(this.items, this.sortState);
  }

  cancelEdit(): void { this.editingModel = null; this.editingScheduleDayOff = {}; this.editingQualificationIds = []; this.editingFieldErrors = {}; }

  applyUpdate(): void {
    if (!this.editingModel || this.editingModel.id == null) return;
    const id = this.editingModel.mecanographicNumber ?? this.editingModel.id;
    const dto: any = {
      mecanographicNumber: this.editingModel.mecanographicNumber,
      shortName: this.editingModel.shortName,
      email: this.editingModel.email,
      phone: this.editingModel.phone,
      qualificationIds: this.editingQualificationIds, // Array de IDs
      operationalWindow: this.buildOperationalWindowFromEditingModel(),
      status: this.editingModel.status || null,
      organizationId: this.editingModel.organizationId
    };
    this.svc.update(id ?? '', dto).subscribe(() => {
      const numericId = Number(this.editingModel?.id ?? id);
      // Refresh list and close inline editor after successful save
      this.svc.get(numericId).subscribe({
        next: (full: any) => {
          // Update cached model for consistency, then close editor
          this.editingModel = { ...full } as any;
          this.editingQualificationIds = Array.isArray(full?.qualificationIds)
            ? (full.qualificationIds as any[]).map(x => Number(x)).filter(n => !!n)
            : [];
          this.editingScheduleDayOff = {};
          this.populateInlineScheduleFields(this.editingModel as any);
          this.cancelEdit();
          this.load();
          this.createSuccess = 'Updated successfully.';
          this.editingFieldErrors = {};
          setTimeout(() => this.createSuccess = null, 2000);
        },
        error: () => {
          this.cancelEdit();
          this.load();
          this.createSuccess = 'Updated successfully.';
          this.editingFieldErrors = {};
          setTimeout(() => this.createSuccess = null, 2000);
        }
      });
    }, err => {
      const serverErr = err?.error;
      if (err?.status === 400 && serverErr && typeof serverErr === 'object' && serverErr.errors && typeof serverErr.errors === 'object') {
        this.errorMessage = '';
        this.editingFieldErrors = {};
        const other: string[] = [];
        for (const key of Object.keys(serverErr.errors)) {
          const msgs = serverErr.errors[key] || [];
          const joined = Array.isArray(msgs) ? msgs.join(' ') : String(msgs);
          const tryKeys = [key, key.charAt(0).toLowerCase() + key.slice(1), key.toLowerCase()];
          let applied = false;
          for (const tk of tryKeys) {
            if (['mecanographicNumber','shortName','email','phone','status','organizationId'].includes(tk)) {
              this.editingFieldErrors[tk] = joined;
              applied = true; break;
            }
          }
          if (!applied) other.push(joined);
        }
        if (other.length) this.errorMessage = other.join(' ');
      } else {
        this.errorMessage = typeof serverErr === 'string' ? serverErr : (serverErr ? JSON.stringify(serverErr) : err?.message || 'Update failed');
      }
    });
  }

  private buildOperationalWindowFromEditingModel(): any {
    if (!this.editingModel) return null;
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const op: any = {};
    for (const day of days) {
      const key = day.toLowerCase();
      const isOff = this.editingScheduleDayOff[key];
      const start = (this.editingModel as any)[key + 'Start'] ?? '';
      const end = (this.editingModel as any)[key + 'End'] ?? '';
      if (isOff || this.isDayOffValue(start) || this.isDayOffValue(end)) {
        op[day] = { TimeSlots: [] };
        continue;
      }
      if (!start && !end) {
        op[day] = { TimeSlots: [] };
        continue;
      }
      op[day] = { TimeSlots: [{ StartTime: start || '', EndTime: end || '' }] };
    }
    return op;
  }

  onToggleCreate(): void { this.showCreatePanel = !this.showCreatePanel; this.createError = null; this.createSuccess = null; }

  // Handler for embedded form saved event
  onCreateSaved(): void {
    this.showCreatePanel = false;
    this.load();
    this.createError = null;
    this.createSuccess = null;
  }

  onCreate(): void {
    this.createError = null;
    this.createSuccess = null;
    // Validate required fields
    const errs: string[] = [];
    const m = this.createModel as any;
    if (!m.mecanographicNumber) errs.push('Mecanographic number is required.');
    if (!m.shortName) errs.push('Short name is required.');
    if (!m.email) errs.push('Email is required.');
    else {
      const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
      if (!re.test(String(m.email))) errs.push('Email format invalid.');
    }
    if (!m.phone) errs.push('Phone is required.');
    if (!m.status) errs.push('Status is required.');
    if (m.organizationId == null || m.organizationId === '') errs.push('Organization ID is required.');
    if (errs.length) { this.createError = errs.join(' '); return; }

    const dto: any = {
      mecanographicNumber: this.createModel.mecanographicNumber,
      shortName: this.createModel.shortName,
      email: this.createModel.email || '',
      phone: this.createModel.phone || '',
      qualificationIds: this.selectedQualificationIdsForCreate || [], // could be empty
      operationalWindow: this.buildOperationalWindowFromCreateModel(),
      status: this.createModel.status || null,
      organizationId: Number(this.createModel.organizationId)
    };
    this.createLoading = true;
    this.svc.create(dto).subscribe(_ => {
      this.createLoading = false;
      this.createSuccess = 'Staff created successfully.';
      this.showCreatePanel = false;
      this.resetCreate();
      this.load();
      setTimeout(() => this.createSuccess = null, 2000);
    }, err => {
      this.createLoading = false;
      const serverErr = err?.error;
      if (err?.status === 400 && serverErr && typeof serverErr === 'object' && serverErr.errors && typeof serverErr.errors === 'object') {
        const parts: string[] = [];
        for (const k of Object.keys(serverErr.errors)) {
          const v = serverErr.errors[k];
          parts.push(Array.isArray(v) ? v.join(' ') : String(v));
        }
        this.createError = parts.join(' ');
      } else {
        this.createError = typeof serverErr === 'string' ? serverErr : (serverErr ? JSON.stringify(serverErr) : err?.message || 'Create failed');
      }
      console.error('Create error', err);
    });
  }

  closeSchedule(): void { this.selectedSchedule = null; this.selectedScheduleDisplay = null; this.selectedScheduleOwnerKey = null; }
  toggleRawSchedule(): void { this.showRawSchedule = !this.showRawSchedule; }

  toggleInlineSchedule(): void {
    if (!this.editingModel) return;
    (this.editingModel as any).showInlineSchedule = !((this.editingModel as any).showInlineSchedule);
  }

  isArray(v: any): boolean { return Array.isArray(v); }

  openSchedule(it: Staff): void {
    // decide a stable owner key for this item (prefer id, fallback to mecanographicNumber)
    const ownerKey = it && (it.id != null ? String(it.id) : (it.mecanographicNumber != null ? String(it.mecanographicNumber) : null));
    // if the same item's schedule is already open, toggle it closed
    if (ownerKey != null && this.selectedScheduleOwnerKey === ownerKey) {
      this.closeSchedule();
      return;
    }
    const process = (rawOp: any) => {
      let op = rawOp;
      if (typeof op === 'string') {
        try { op = JSON.parse(op); } catch (e) { /* leave as string */ }
      }
      this.selectedSchedule = op || null;
      const getDay = (d: any) => {
        if (d == null) return 'day off';
        if (typeof d === 'string') return d;
        if (Array.isArray(d)) {
          if (d.length === 0) return 'day off';
          if (typeof d[0] === 'string') return d as string[];
          const parts = d.map((ts: any) => {
            const s = ts.StartTime ?? ts.startTime ?? ts.start ?? '';
            const e = ts.EndTime ?? ts.endTime ?? ts.end ?? '';
            return s || e ? `${s} to ${e}`.trim() : 'day off';
          });
          return parts.length === 1 ? parts[0] : parts;
        }
        const slots = d.TimeSlots || d.timeSlots || null;
        if (slots && Array.isArray(slots) && slots.length) {
          const parts = slots.map((ts: any) => {
            const s = ts.StartTime ?? ts.startTime ?? ts.start ?? '';
            const e = ts.EndTime ?? ts.endTime ?? ts.end ?? '';
            return s || e ? `${s} to ${e}`.trim() : 'day off';
          });
          return parts.length === 1 ? parts[0] : parts;
        }
        if (typeof d === 'object') {
          const vals = Object.values(d || {});
          if (vals.length === 0) return 'day off';
          if (vals.every(v => typeof v === 'string')) return vals.length === 1 ? vals[0] : (vals as string[]);
          if (vals.every(v => Array.isArray(v) && v.length && typeof v[0] === 'string')) {
            const flat = ([] as string[]).concat(...(vals as string[][]));
            return flat.length === 1 ? flat[0] : flat;
          }
          const maybeSlots: string[] = [];
          for (const v of vals) {
            if (v && typeof v === 'object') {
              const inner = (v as any).TimeSlots || (v as any).timeSlots || (Array.isArray(v) ? v : null);
              if (inner && Array.isArray(inner)) {
                for (const ts of inner) {
                  const s = ts.StartTime ?? ts.startTime ?? ts.start ?? '';
                  const e = ts.EndTime ?? ts.endTime ?? ts.end ?? '';
                  if (s || e) maybeSlots.push(`${s} to ${e}`.trim());
                }
              }
            }
          }
          if (maybeSlots.length) return maybeSlots.length === 1 ? maybeSlots[0] : maybeSlots;
        }
        return 'day off';
      };
      const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
      const dd: Record<string, string | string[]> = {};
      for (const day of days) {
        const keyVariants = [day, day.toLowerCase()];
        let found = null as any;
        for (const k of keyVariants) { if (op && op[k] !== undefined) { found = op[k]; break; } }
        dd[day] = getDay(found);
      }
      this.selectedScheduleDisplay = dd;
      // mark which item's schedule is being displayed
      this.selectedScheduleOwnerKey = ownerKey || null;
    };
    const existing = (it as any).operationalWindow ?? (it as any).OperationalWindow ?? (it as any).schedule ?? (it as any).Schedule ?? null;
    if (existing) {
      process(existing);
      return;
    }
    if (it.id == null) {
      this.selectedSchedule = null; this.selectedScheduleDisplay = null; return;
    }
    this.svc.get(it.id).subscribe(full => {
      const f: any = full as any;
      const op = f.operationalWindow ?? f.OperationalWindow ?? f.schedule ?? f.Schedule ?? null;
      process(op);
    }, () => {
      this.selectedSchedule = null; this.selectedScheduleDisplay = null;
      this.selectedScheduleOwnerKey = null;
    });
  }

  onDeactivate(item: Staff): void {
    const id = item.mecanographicNumber ?? item.id;
    if (!id) return;
    const yes = confirm(`Deactivate staff ${item.shortName || id}?`);
    if (!yes) return;
    this.deactivatingIds.add(Number(item.id ?? 0));
    this.svc.deactivate(id).subscribe(() => {
      this.deactivatingIds.delete(Number(item.id ?? 0));
      this.load();
    }, () => {
      this.deactivatingIds.delete(Number(item.id ?? 0));
      this.errorMessage = 'Failed to deactivate staff';
    });
  }

  delete(item: Staff): void {
    if (item.id == null) return;
    const confirmed = confirm(`Delete staff "${item.shortName || item.id}"?`);
    if (!confirmed) return;
    this.loading = true;
    this.errorMessage = '';
    this.svc.delete(item.id).subscribe(() => {
      this.loading = false;
      this.load();
    }, err => {
      this.loading = false;
      this.errorMessage = err?.error?.message || err?.error || 'Delete failed';
    });
  }

  resetCreate(): void {
    this.createModel = {
      mecanographicNumber: '',
      shortName: '',
      email: '',
      phone: '',
      operationalWindow: null,
      status: '',
      organizationId: undefined
    } as any;
    this.selectedQualificationIdsForCreate = [];
    for (const d of this.weekdays) {
      this.createScheduleDayOff[d.key] = false;
      (this.createModel as any)[d.key + 'Start'] = '';
      (this.createModel as any)[d.key + 'End'] = '';
    }
  }

  onCheckboxChange(event: Event, id: number): void {
    const checked = (event.target as HTMLInputElement).checked;
    const idx = this.editingQualificationIds.indexOf(id);
    if (checked && idx === -1) {
      this.editingQualificationIds.push(id);
    } else if (!checked && idx !== -1) {
      this.editingQualificationIds.splice(idx, 1);
    }
  }

  // Handler for day-off checkbox from the template: event-based to avoid template target casting.
  toggleDayOff(event: Event, dayKey: string): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.editingScheduleDayOff[dayKey] = checked;
    if (checked && this.editingModel) {
      (this.editingModel as any)[dayKey + 'Start'] = '';
      (this.editingModel as any)[dayKey + 'End'] = '';
    }
  }

  // Toggle day-off checkbox in the create form
  onCreateDayOffToggle(event: Event, dayKey: string): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.createScheduleDayOff[dayKey] = checked;
    if (checked) {
      (this.createModel as any)[dayKey + 'Start'] = '';
      (this.createModel as any)[dayKey + 'End'] = '';
    }
  }

  // Build operationalWindow object from createModel fields and createScheduleDayOff flags
  private buildOperationalWindowFromCreateModel(): any {
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const op: any = {};
    for (const day of days) {
      const key = day.toLowerCase();
      const isOff = !!this.createScheduleDayOff[key];
      const start = (this.createModel as any)[key + 'Start'] ?? '';
      const end = (this.createModel as any)[key + 'End'] ?? '';
      if (isOff || this.isDayOffValue(start) || this.isDayOffValue(end)) {
        op[day] = { TimeSlots: [] };
        continue;
      }
      if (!start && !end) {
        op[day] = { TimeSlots: [] };
        continue;
      }
      op[day] = { TimeSlots: [{ StartTime: start || '', EndTime: end || '' }] };
    }
    return Object.keys(op).length ? op : null;
  }

  private populateInlineScheduleFields(em: any): void {
    if (!em) return;
    // Try several property names that might contain the operational window
    const op = em.operationalWindow ?? em.OperationalWindow ?? em.schedule ?? em.Schedule ?? null;
    const days = [
      { key: 'monday', label: 'Monday' },
      { key: 'tuesday', label: 'Tuesday' },
      { key: 'wednesday', label: 'Wednesday' },
      { key: 'thursday', label: 'Thursday' },
      { key: 'friday', label: 'Friday' },
      { key: 'saturday', label: 'Saturday' },
      { key: 'sunday', label: 'Sunday' }
    ];
    for (const d of days) {
      const v = this.extractDayValue(op, d.key);
      if (!v) {
        (em as any)[d.key + 'Start'] = '';
        (em as any)[d.key + 'End'] = '';
        this.editingScheduleDayOff[d.key] = true;
        continue;
      }
      if (typeof v === 'string') {
        const s = this.parseSlotString(v);
        if (s === null) {
          (em as any)[d.key + 'Start'] = '';
          (em as any)[d.key + 'End'] = '';
          this.editingScheduleDayOff[d.key] = true;
        } else {
          (em as any)[d.key + 'Start'] = s.start;
          (em as any)[d.key + 'End'] = s.end;
          this.editingScheduleDayOff[d.key] = false;
        }
      } else if (Array.isArray(v)) {
        // array of strings or slots; take first
        const first = v[0];
        if (typeof first === 'string') {
          const s = this.parseSlotString(first);
          if (s === null) { (em as any)[d.key + 'Start'] = ''; (em as any)[d.key + 'End'] = ''; this.editingScheduleDayOff[d.key] = true; }
          else { (em as any)[d.key + 'Start'] = s.start; (em as any)[d.key + 'End'] = s.end; this.editingScheduleDayOff[d.key] = false; }
        } else if (first && typeof first === 'object') {
          const start = first.StartTime ?? first.startTime ?? first.start ?? '';
          const end = first.EndTime ?? first.endTime ?? first.end ?? '';
          if (!start && !end) { (em as any)[d.key + 'Start'] = ''; (em as any)[d.key + 'End'] = ''; this.editingScheduleDayOff[d.key] = true; }
          else { (em as any)[d.key + 'Start'] = start; (em as any)[d.key + 'End'] = end; this.editingScheduleDayOff[d.key] = false; }
        } else {
          (em as any)[d.key + 'Start'] = ''; (em as any)[d.key + 'End'] = ''; this.editingScheduleDayOff[d.key] = true;
        }
      } else if (typeof v === 'object') {
        // object with TimeSlots or with Start/End
        const slots = v.TimeSlots ?? v.timeSlots ?? null;
        if (slots && Array.isArray(slots) && slots.length) {
          const ts = slots[0];
          const start = ts.StartTime ?? ts.startTime ?? ts.start ?? '';
          const end = ts.EndTime ?? ts.endTime ?? ts.end ?? '';
          if (!start && !end) { (em as any)[d.key + 'Start'] = ''; (em as any)[d.key + 'End'] = ''; this.editingScheduleDayOff[d.key] = true; }
          else { (em as any)[d.key + 'Start'] = start; (em as any)[d.key + 'End'] = end; this.editingScheduleDayOff[d.key] = false; }
        } else {
          // fallback: no slots and no Start/End, consider day off
          (em as any)[d.key + 'Start'] = '';
          (em as any)[d.key + 'End'] = '';
          this.editingScheduleDayOff[d.key] = true;
        }
      } else {
        (em as any)[d.key + 'Start'] = '';
        (em as any)[d.key + 'End'] = '';
        this.editingScheduleDayOff[d.key] = true;
      }
    }
  }

  private extractDayValue(op: any, key: string): any {
    if (!op) return null;
    if (op[key] !== undefined) return op[key];
    const cap = key.charAt(0).toUpperCase() + key.slice(1);
    if (op[cap] !== undefined) return op[cap];
    return null;
  }

  private parseSlotString(s: string): { start: string; end: string } | null {
    if (!s) return null;
    const normalized = s.replace(/\s*h\b/gi, '').trim();
    if (!normalized) return null;
    // treat variants like 'day off', 'day-off', 'day_off' as day-off
    const normalizedSimple = normalized.replace(/[-_]/g, ' ').toLowerCase();
    if (normalizedSimple.includes('day') && normalizedSimple.includes('off')) return null;
    const parts = normalized.split(/\s+to\s+/i);
    if (parts.length === 1) {
      // single value
      const p = parts[0].trim();
      if (!p) return null;
      return { start: p, end: '' };
    }
    const start = (parts[0] || '').trim();
    const end = (parts[1] || '').trim();
    if (!start && !end) return null;
    return { start: start || '', end: end || '' };
  }

  private isDayOffValue(v: any): boolean {
    if (v == null) return false;
    if (typeof v !== 'string') return false;
    const norm = v.replace(/[-_]/g, ' ').toLowerCase();
    return norm.includes('day') && norm.includes('off');
  }

  onCreateCheckboxChange(event: Event, id: number): void {
    const checked = (event.target as HTMLInputElement).checked;
    const idx = this.selectedQualificationIdsForCreate.indexOf(id);
    if (checked && idx === -1) this.selectedQualificationIdsForCreate.push(id);
    else if (!checked && idx !== -1) this.selectedQualificationIdsForCreate.splice(idx, 1);
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  clearFilters(): void {
    this.searchId = '';
    this.searchName = '';
    this.searchStatus = '';
    this.searchQualification = '';
    this.load();
  }
}
