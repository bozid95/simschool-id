import { Module } from '@nestjs/common';
import { NumberSequencesModule } from '../finance/sequences/number-sequences.module.js';
import { LibraryController } from './library.controller.js';
import { LibraryBooksImportService } from './library-books-import.service.js';
import { LibraryFilesController } from './library-files.controller.js';
import { LibraryBooksService } from './library-books.service.js';
import { LibraryLoansService } from './library-loans.service.js';
import { LibraryReportsService } from './library-reports.service.js';

@Module({
  imports: [NumberSequencesModule],
  controllers: [LibraryController, LibraryFilesController],
  providers: [
    LibraryBooksService,
    LibraryLoansService,
    LibraryBooksImportService,
    LibraryReportsService,
  ],
  exports: [LibraryLoansService],
})
export class LibraryModule {}
