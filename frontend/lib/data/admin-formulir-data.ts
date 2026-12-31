export type JenisProposal = 'penelitian' | 'pengabdian' | 'kkn';

export type TipeInput = 'text' | 'textarea' | 'select' | 'number' | 'file';

export interface FormFieldConfig {
  id: string; // e.g. "ffc-001"
  jenis_proposal: JenisProposal;
  field_name: string;
  label: string;
  tipe_input: TipeInput;
  opsi?: string[];
  wajib: boolean;
  urutan: number;
  help_text?: string;
}

export const INITIAL_FORM_FIELD_CONFIGS: FormFieldConfig[] = [];
