import { ResponseObject } from '../../types'

// --- Asset ---

export interface IAddAssetRequest {
  name: string
  location: string
  categoryId: string
  make?: string
  model?: string
}

export interface IAddAssetResponse extends ResponseObject {
  response: string
}

// --- Asset Category ---

export interface IAddAssetCategoryRequest {
  name: string
}

export interface IAddAssetCategoryResponse extends ResponseObject {
  response: string
}

//

export interface IAssetCategory {
  id: string
  name: string
}

export interface IGetAssetCategoriesResponse extends ResponseObject {
  response: IAssetCategory[]
}

//

export interface IAsset {
  id: string
  name: string
  location: string
  categoryId: string
  make: string
  model: string
}

export interface IGetAssetsResponse extends ResponseObject {
  response: IAsset[]
}
