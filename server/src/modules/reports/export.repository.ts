import { BaseRepository } from '../../repositories/base.repository';
import ReportExportModel, { IReportExport } from './export.model';

export class ExportRepository extends BaseRepository<IReportExport> {
    constructor() {
        super(ReportExportModel);
    }
}

export const exportRepository = new ExportRepository();
export default exportRepository;
