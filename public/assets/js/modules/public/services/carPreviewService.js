import { carsResource } from "../../../resources/carsResource.js";
import { imagesResource } from "../../../resources/imagesResource.js";
import { inspectionsResource } from "../../../resources/inspectionsResource.js";
import { isApiFetchFailure } from "../../../core/apiClient.js";
import { inspectionMode } from "../../../utils/inspectionFiles.js";

const NETWORK_FAILURE_MESSAGE = "Koneksi bermasalah. Periksa internet, lalu coba muat ulang.";
const SERVER_FAILURE_MESSAGE = "Server sedang bermasalah. Coba muat ulang beberapa saat lagi.";
const REQUEST_FAILURE_MESSAGE = "Pratinjau belum dapat dimuat. Coba muat ulang atau kembali ke daftar mobil.";

export async function loadSellerCarPreview(carId, {
  signal,
  archived = false,
  cars = carsResource,
  images = imagesResource,
  inspections = inspectionsResource,
} = {}) {
  return loadCarPreview(carId, {
    signal,
    images,
    // Tanpa ?status=archived (mis. tautan yang disalin atau dibuka langsung),
    // mobil yang sudah dikeluarkan dijawab 404 oleh detail seller; cari di
    // daftar arsip dulu, sama seperti halaman Foto dan Inspeksi. Tidak ketemu
    // = tetap 404 (tidak tersedia).
    loadCar: () => archived
      ? findArchivedSellerCar(carId, signal, cars)
      : cars.sellerDetail(carId, { signal }).catch(async (error) => {
        if (Number(error?.status ?? 0) !== 404) {
          throw error;
        }
        const archivedCar = await findArchivedSellerCar(carId, signal, cars);
        if (!archivedCar) {
          throw error;
        }
        return archivedCar;
      }),
    loadInspection: () => inspections.byCar(carId, { signal }),
    loadInspectionFiles: () => inspections.files(carId, { signal }),
    notFoundOn404: !archived,
    missingCarResult: archived ? "not_found" : "failure",
  });
}

export async function loadAdminCarPreview(carId, {
  signal,
  cars = carsResource,
  images = imagesResource,
  inspections = inspectionsResource,
} = {}) {
  return loadCarPreview(carId, {
    signal,
    images,
    loadCar: () => cars.adminDetail(carId, { signal }),
    loadInspection: () => inspections.adminByCar(carId, { signal }),
    loadInspectionFiles: () => inspections.files(carId, { signal }),
    notFoundOn404: true,
    missingCarResult: "not_found",
  });
}

async function loadCarPreview(carId, {
  signal,
  images,
  loadCar,
  loadInspection,
  loadInspectionFiles = null,
  notFoundOn404 = false,
  missingCarResult = "failure",
}) {
  let car;
  try {
    car = await loadCar();
  } catch (error) {
    if (notFoundOn404 && Number(error?.status) === 404) {
      return notFoundResult();
    }

    return failureResult(error);
  }

  if (!car) {
    return missingCarResult === "not_found"
      ? notFoundResult()
      : failureResult({ code: "missing_car_payload" });
  }

  let carImages;
  try {
    carImages = await images.listByCar(carId, { signal });
  } catch (error) {
    return failureResult(error);
  }

  const hasInspectionSummary = ["partial", "completed"].includes(
    String(car.inspection_summary_status ?? "").toLowerCase(),
  );
  // Upload Inspeksi: pratinjau menampilkan file inspeksi selama showroomnya
  // memakai versi upload (gagal dimuat = pratinjau tanpa file, bukan error).
  const uploadMode = inspectionMode(car.inspection_mode) === "upload";
  let inspectionFiles = [];
  if (uploadMode && Number(car.inspection_file_count ?? 0) > 0 && typeof loadInspectionFiles === "function") {
    try {
      inspectionFiles = (await loadInspectionFiles())?.files ?? [];
    } catch (error) {
      inspectionFiles = [];
    }
  }
  let inspection = null;
  if (!uploadMode && car.listing_status === "published" && hasInspectionSummary) {
    try {
      inspection = await loadInspection();
    } catch (error) {
      // A missing report is a genuine absence; connection and server failures
      // remain failures so the UI does not present them as an empty report.
      if (Number(error?.status) !== 404) {
        return failureResult(error);
      }
    }
  }

  if (!Array.isArray(carImages)) {
    return failureResult({ code: "invalid_images_payload" });
  }

  return {
    status: "ready",
    detail: {
      car,
      images: carImages,
      inspection,
      inspectionFiles,
    },
  };
}

/**
 * Mobil milik seller untuk halaman Foto dan Inspeksi, termasuk yang sudah
 * dikeluarkan dari listing: detail seller dijawab 404 untuk mobil yang
 * diarsipkan, jadi mobil itu dicari di daftar arsip seperti di Pratinjau.
 */
export async function loadSellerCar(carId, { signal, cars = carsResource } = {}) {
  try {
    return await cars.sellerDetail(carId, { signal });
  } catch (error) {
    if (Number(error?.status ?? 0) !== 404) {
      throw error;
    }
    return findArchivedSellerCar(carId, signal, cars);
  }
}

async function findArchivedSellerCar(carId, signal, cars) {
  const limit = 100;
  for (let page = 1; ; page += 1) {
    const result = await cars.sellerList({ listing_status: "archived", page, limit }, { signal });
    const match = result.cars.find((car) => String(car.id) === String(carId));
    if (match) {
      return match;
    }
    if (page * limit >= Number(result.meta?.total ?? 0)) {
      return null;
    }
  }
}

function notFoundResult() {
  return { status: "not_found" };
}

function failureResult(error) {
  const status = Number(error?.status ?? 0);
  let code = "request";
  let message = REQUEST_FAILURE_MESSAGE;

  if (error?.code === "missing_car_payload" || error?.code === "invalid_images_payload") {
    code = "invalid_response";
  } else if (
    isApiFetchFailure(error)
    && error?.name !== "AbortError"
  ) {
    code = "network";
    message = NETWORK_FAILURE_MESSAGE;
  } else if (status >= 500) {
    code = "server";
    message = SERVER_FAILURE_MESSAGE;
  }

  return {
    status: "error",
    code,
    message,
  };
}
