"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScanModel = void 0;
const mongoose_1 = require("mongoose");
const ScanSchema = new mongoose_1.Schema({
    user: { type: String, required: true, index: true },
    scanType: { type: String, required: true, enum: ['message', 'url', 'audio'] },
    input: { type: String, required: true },
    result: {
        riskScore: { type: Number, required: true },
        riskLevel: { type: String, required: true, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
        confidence: { type: Number, required: true },
        explanation: { type: String, required: true },
        suspiciousIndicators: [{ type: String }],
        safetyAdvice: [{ type: String }],
        technicalDetails: { type: mongoose_1.Schema.Types.Mixed }
    }
}, {
    timestamps: true
});
exports.ScanModel = (0, mongoose_1.model)('Scan', ScanSchema);
exports.default = exports.ScanModel;
