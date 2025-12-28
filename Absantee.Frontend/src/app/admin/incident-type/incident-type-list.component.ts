import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IncidentTypeService } from './incident-type.service';
import { IncidentType } from './incident-type.model';

@Component({
  selector: 'app-incident-type-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './incident-type-list.component.html',
  styleUrls: ['./incident-type-list.component.css']
})
export class IncidentTypeListComponent implements OnInit {
  incidentTypes: IncidentType[] = [];
  tree: IncidentTypeNode[] = [];
  selectedParentId: string | 'all' = 'all';
  severityFilter: 'all' | 'Minor' | 'Major' | 'Critical' = 'all';
  searchTerm = '';
  errorMessage: string | null = null;

  constructor(private incidentTypeService: IncidentTypeService) {}

  ngOnInit(): void {
    this.loadIncidentTypes();
  }

  loadIncidentTypes(): void {
    this.incidentTypeService.getAll().subscribe(types => {
      this.incidentTypes = types;
      this.tree = this.buildTree(types);
      this.errorMessage = null;
    });
  }

  onDelete(code: string): void {
    if (!confirm('Delete this incident type?')) return;
    this.incidentTypeService.delete(code).subscribe({
      next: () => {
        this.errorMessage = null;
        this.loadIncidentTypes();
      },
      error: (err) => {
        const apiMsg = err?.error?.message || '';
        if (apiMsg.toLowerCase().includes('child')) {
          this.errorMessage = 'Cannot delete an incident type that has child types. Reassign or delete children first.';
        } else {
          this.errorMessage = apiMsg || 'Failed to delete incident type. Please try again.';
        }
        console.error('[IncidentTypeList] delete failed', err);
      }
    });
  }

  filteredNodes(): IncidentTypeNode[] {
    let nodes = this.tree;

    if (this.severityFilter !== 'all' || this.searchTerm.trim()) {
      const filtered = this.incidentTypes.filter(t => {
        const severityOk = this.severityFilter === 'all' || t.severity === this.severityFilter;
        const term = this.searchTerm.trim().toLowerCase();
        const searchOk = !term || (t.code?.toLowerCase().includes(term) || t.name?.toLowerCase().includes(term) || t.description?.toLowerCase().includes(term));
        return severityOk && searchOk;
      });
      nodes = this.buildTree(filtered);
    }

    if (this.selectedParentId === 'all') return nodes;
    const node = this.findNode(this.selectedParentId, nodes);
    return node ? [node] : [];
  }

  parentLabel(node: IncidentType): string | null {
    if (!node.parentIncidentTypeId) return null;
    const parent = this.incidentTypes.find(t => t.id === node.parentIncidentTypeId);
    return parent ? `${parent.code} — ${parent.name}` : node.parentIncidentTypeId;
  }

  private buildTree(types: IncidentType[]): IncidentTypeNode[] {
    const map = new Map<string, IncidentTypeNode>();
    types.forEach(t => map.set(t.id, { ...t, children: [] }));

    const roots: IncidentTypeNode[] = [];
    map.forEach(node => {
      if (node.parentIncidentTypeId && map.has(node.parentIncidentTypeId)) {
        map.get(node.parentIncidentTypeId)!.children.push(node);
      } else {
        roots.push(node);
      }
    });
    return roots;
  }

  private findNode(id: string, nodes: IncidentTypeNode[]): IncidentTypeNode | undefined {
    for (const node of nodes) {
      if (node.id === id) return node;
      const found = this.findNode(id, node.children);
      if (found) return found;
    }
    return undefined;
  }
}

interface IncidentTypeNode extends IncidentType {
  children: IncidentTypeNode[];
}
