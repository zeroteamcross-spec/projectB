import { apiClient } from "../core/apiClient.js";
import { toQueryString } from "../utils/queryString.js";
import { inspectionMode } from "../utils/inspectionFiles.js";
import { xhrRequest } from "./imagesResource.js";

export const inspectionsResource = {
  /** Upload Inspeksi: versi inspeksi showroom mobil ini + file inspeksinya. */
  async files(carId, options = {}) {
    const response = await apiClient.get(`/cars/${encodeURIComponent(carId)}/inspection-files`, options);
    return {
      mode: inspectionMode(response.data?.inspection_mode),
      files: Array.isArray(response.data?.files) ? response.data.files : [],
    };
  },

  async uploadFile(carId, file, { onProgress = null } = {}) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await xhrRequest({
      method: "POST",
      path: `/cars/${encodeURIComponent(carId)}/inspection-files`,
      body: formData,
      onProgress,
    });
    return response.data?.file ?? null;
  },

  async deleteFile(carId, fileId, options = {}) {
    const response = await apiClient.delete(`/cars/${encodeURIComponent(carId)}/inspection-files/${encodeURIComponent(fileId)}`, options);
    return response.data?.file ?? null;
  },

  async updateMode(showroomId, mode, options = {}) {
    const response = await apiClient.patch(`/showrooms/${encodeURIComponent(showroomId)}/mine/inspection-mode`, {
      inspection_mode: inspectionMode(mode),
    }, options);
    return inspectionMode(response.data?.inspection_mode);
  },

  async sellerOverview(filters = {}, options = {}) {
    const response = await apiClient.get(`/seller/inspection/overview${toQueryString(filters)}`, options);
    return response.data?.overview ?? emptyOverview();
  },

  async templates(options = {}) {
    const response = await apiClient.get("/inspection-templates", options);
    return response.data?.templates ?? [];
  },

  async templatesForCar(carId, options = {}) {
    const response = await apiClient.get(`/cars/${encodeURIComponent(carId)}/inspection-templates`, options);
    return response.data?.templates ?? [];
  },

  async showroomTemplates(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine/inspection-templates`, options);
    return response.data?.templates ?? [];
  },

  async createShowroomTemplate(showroomId, payload = {}, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/inspection-templates`, payload, options);
    return response.data?.template ?? null;
  },

  async updateShowroomTemplate(showroomId, templateId, payload = {}, options = {}) {
    const response = await apiClient.patch(`/showrooms/${encodeURIComponent(showroomId)}/mine/inspection-templates/${encodeURIComponent(templateId)}`, payload, options);
    return response.data?.template ?? null;
  },

  async reorderShowroomTemplates(showroomId, sections = [], options = {}) {
    const response = await apiClient.patch(`/showrooms/${encodeURIComponent(showroomId)}/mine/inspection-templates/reorder`, { sections }, options);
    return response.data?.templates ?? [];
  },

  async copyShowroomTemplates(targetShowroomId, sourceShowroomId, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(targetShowroomId)}/mine/inspection-templates/copy`, {
      source_showroom_id: Number(sourceShowroomId),
    }, options);
    return response.data?.copy ?? null;
  },

  async adminTemplates(options = {}) {
    const response = await apiClient.get("/admin/inspection-templates", options);
    return response.data?.templates ?? [];
  },

  async createTemplate(payload = {}, options = {}) {
    const response = await apiClient.post("/admin/inspection-templates", payload, options);
    return response.data?.template ?? null;
  },

  async byCar(carId, options = {}) {
    const response = await apiClient.get(`/cars/${encodeURIComponent(carId)}/inspection-report`, options);
    return response.data?.report ?? null;
  },

  async sellerByCar(carId, options = {}) {
    const response = await apiClient.get(`/seller/cars/${encodeURIComponent(carId)}/inspection-report`, options);
    return response.data?.report ?? null;
  },

  async adminByCar(carId, options = {}) {
    const response = await apiClient.get(`/admin/cars/${encodeURIComponent(carId)}/inspection-report`, options);
    return response.data?.report ?? null;
  },

  async createReport(carId, payload = {}, options = {}) {
    const response = await apiClient.post(`/cars/${encodeURIComponent(carId)}/inspection-reports`, payload, options);
    return response.data?.report ?? null;
  },

  async updateReport(reportId, payload = {}, options = {}) {
    const response = await apiClient.patch(`/inspection-reports/${encodeURIComponent(reportId)}`, payload, options);
    return response.data?.report ?? null;
  },

  async createItem(reportId, payload = {}, options = {}) {
    const response = await apiClient.post(`/inspection-reports/${encodeURIComponent(reportId)}/items`, payload, options);
    return response.data?.report ?? null;
  },

  async updateItem(reportId, itemId, payload = {}, options = {}) {
    const response = await apiClient.patch(`/inspection-reports/${encodeURIComponent(reportId)}/items/${encodeURIComponent(itemId)}`, payload, options);
    return response.data?.report ?? null;
  },

  async updateTemplate(templateId, payload = {}, options = {}) {
    const response = await apiClient.patch(`/admin/inspection-templates/${encodeURIComponent(templateId)}`, payload, options);
    return response.data?.template ?? null;
  },
};

function emptyOverview() {
  return {
    cars: [],
    reports_by_car_id: {},
    templates: [],
    summary: {
      total_cars: 0,
      completed: 0,
      partial: 0,
      not_checked: 0,
      published_reports: 0,
    },
  };
}
