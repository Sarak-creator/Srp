export interface BackupCounts {
  system_settings?: number;
  container_units?: number;
  users?: number;
  products?: number;
  customers?: number;
  suppliers?: number;
  orders?: number;
  order_items?: number;
  customer_payments?: number;
  broken_products?: number;
  operational_expenses?: number;
}

export interface BackupPayload {
  system: string;
  version: string;
  exportedAt: string;
  counts: BackupCounts;
  data: Record<string, any[]>;
}

export const DatabaseService = {
  /**
   * Export and trigger download of the complete database backup JSON file
   */
  async exportBackup(): Promise<{ success: boolean; filename?: string; counts?: BackupCounts; error?: string }> {
    try {
      const res = await fetch('/api/database', {
        method: 'GET',
      });

      if (!res.ok) {
        const errorJson = await res.json().catch(() => ({}));
        throw new Error(errorJson.error || `Export failed with status ${res.status}`);
      }

      const backupData: BackupPayload = await res.json();
      const dateStr = new Date().toISOString().slice(0, 10);
      const timeStr = new Date().toTimeString().slice(0, 5).replace(':', '-');
      const filename = `srp_water_erp_backup_${dateStr}_${timeStr}.json`;

      // Trigger browser download
      const jsonBlob = new Blob([JSON.stringify(backupData, null, 2)], {
        type: 'application/json',
      });
      const downloadUrl = URL.createObjectURL(jsonBlob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      return {
        success: true,
        filename,
        counts: backupData.counts,
      };
    } catch (err: any) {
      console.error('Database export error:', err);
      return { success: false, error: err?.message || 'Failed to download backup' };
    }
  },

  /**
   * Restore database from parsed backup JSON payload
   */
  async restoreFromBackup(backupData: BackupPayload): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      if (!backupData || !backupData.data) {
        return { success: false, error: 'ទម្រង់ឯកសារ Backup មិនត្រឹមត្រូវ (Invalid backup structure)' };
      }

      const res = await fetch('/api/database', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'restore',
          backupData,
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Restore operation failed');
      }

      return { success: true, message: result.message };
    } catch (err: any) {
      console.error('Database restore error:', err);
      return { success: false, error: err?.message || 'Failed to restore database' };
    }
  },

  /**
   * Reset database: Delete all transactional data, customers, products, and non-admin users.
   * STRICTLY PRESERVES Admin account and Product units (container_units).
   */
  async resetAllData(): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const res = await fetch('/api/database', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'reset',
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Reset operation failed');
      }

      return { success: true, message: result.message };
    } catch (err: any) {
      console.error('Database reset error:', err);
      return { success: false, error: err?.message || 'Failed to reset database' };
    }
  },
};
