import { Module } from '@nestjs/common';
import { NumberSequencesModule } from '../finance/sequences/number-sequences.module.js';
import { LetterheadModule } from '../system/letterhead/letterhead.module.js';
import { DispositionsService } from './dispositions.service.js';
import { IncomingLettersService } from './incoming-letters.service.js';
import { LetterFilesService } from './letter-files.service.js';
import { LetterTemplatesController } from './letter-templates.controller.js';
import { LetterTemplatesService } from './letter-templates.service.js';
import { LetterSettingsService } from './letter-settings.service.js';
import { LettersController } from './letters.controller.js';
import { LettersDirectoryService } from './letters-directory.service.js';
import { LettersSettingsController } from './letters-settings.controller.js';
import { OutgoingLettersController } from './outgoing-letters.controller.js';
import { OutgoingLettersService } from './outgoing-letters.service.js';

@Module({
  imports: [NumberSequencesModule, LetterheadModule],
  controllers: [
    LettersController,
    LettersSettingsController,
    OutgoingLettersController,
    LetterTemplatesController,
  ],
  providers: [
    IncomingLettersService,
    DispositionsService,
    LetterFilesService,
    LetterSettingsService,
    LettersDirectoryService,
    OutgoingLettersService,
    LetterTemplatesService,
  ],
})
export class LettersModule {}
