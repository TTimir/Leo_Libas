import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DateFormatService } from '../../services/DateFormatService';

@Pipe({
  name: 'formatDate',
  standalone: true,
  pure: false
})
export class FormatDatePipe implements PipeTransform {
  private readonly datePipe = new DatePipe('en-US');

  constructor(private readonly dateFormatService: DateFormatService) {}

  transform(value: Date | string | number | null | undefined, format?: string): string {
    if (value === null || value === undefined || value === '') {
      return 'N/A';
    }

    return this.datePipe.transform(value, format ?? this.dateFormatService.selectedFormat()) ?? 'N/A';
  }
}
