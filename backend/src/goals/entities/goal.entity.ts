export class Goal {
  id!: string;
  title!: string;
  endDate!: string;
  status!: 'active' | 'completed';
  createdAt!: string;
}
