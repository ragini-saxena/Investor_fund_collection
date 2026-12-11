import * as investorService from "./service.js"

export const register = async (req, res, next) => {
    try {
        const result = await investorService.registerInvestor(req.body);

        return res.status(201).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const result = await investorService.loginInvestor(req.body);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (req, res, next) => {
    try {
        const result = await investorService.getInvestorProfile(req.investor.investorId);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const updateMe = async (req, res, next) => {
    try {
        const result = await investorService.updateMyProfile(req.investor.investorId, req.body);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const getDashboard = async (req, res, next) => {
    try {
        const result = await investorService.getInvestorDashboard(req.investor.investorId);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const makeInvestment = async (req, res, next) => {
    try {
        const result = await investorService.createInvestment({
            ...req.body,
            investorId: req.investor.investorId
        });

        return res.status(201).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const getSavedCards = async (req, res, next) => {
    try {
        const result = await investorService.getSavedCards(req.investor.investorId);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const saveCard = async (req, res, next) => {
    try {
        const result = await investorService.saveCard({
            ...req.body,
            investorId: req.investor.investorId
        });

        return res.status(201).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const removeCard = async (req, res, next) => {
    try {
        const cardId = Number(req.params.id);
        const result = await investorService.removeSavedCard(cardId, req.investor.investorId);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const getLedger = async (req, res, next) => {
    try {
        const result = await investorService.getLedgerOverview();
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const getReceipt = async (req, res, next) => {
    try {
        const ref = req.query.ref || null;
        // Allow fetching latest for logged-in investor when no ref given
        const investorId = (!ref && req.investor) ? req.investor.investorId : null;
        const result = await investorService.getReceiptDetails({ ref, investorId });
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const adminLogin = async (req, res, next) => {
    try {
        const result = await investorService.adminLogin(req.body);
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const updateInvestmentStatus = async (req, res, next) => {
    try {
        const id = req.params.id;
        const { status, adminNotes } = req.body;
        const result = await investorService.updateInvestmentStatus({ id, status, adminNotes });
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const getAdminStats = async (req, res, next) => {
    try {
        const result = await investorService.getAdminDashboardData();
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const getAdminInvestors = async (req, res, next) => {
    try {
        const result = await investorService.getAdminInvestorsList();
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const getAdminInvestorDetails = async (req, res, next) => {
    try {
        const investorId = req.params.id;
        const result = await investorService.getAdminInvestorById(investorId);
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const submitContactInquiry = async (req, res, next) => {
    try {
        const result = await investorService.submitContactInquiry(req.body);
        return res.status(201).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const getAdminMessages = async (req, res, next) => {
    try {
        const channel = req.query.channel || "all";
        const result = await investorService.getAdminMessages(channel);
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const getAdminContactHistory = async (req, res, next) => {
    try {
        const { investorId, senderContact } = req.query;
        const result = await investorService.getAdminContactHistory({ investorId, senderContact });
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const sendAdminMessage = async (req, res, next) => {
    try {
        const result = await investorService.sendAdminMessage(req.body);
        return res.status(201).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const markAdminMessageRead = async (req, res, next) => {
    try {
        const result = await investorService.markAdminMessageRead(req.params.id);
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const getAdminTemplates = async (req, res, next) => {
    try {
        const result = await investorService.getAdminTemplates();
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const saveAdminTemplate = async (req, res, next) => {
    try {
        const id = req.params.id || req.body.id;
        const result = await investorService.saveAdminTemplate({ ...req.body, id });
        return res.status(id ? 200 : 201).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

export const deleteAdminTemplate = async (req, res, next) => {
    try {
        const result = await investorService.removeAdminTemplate(req.params.id);
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

