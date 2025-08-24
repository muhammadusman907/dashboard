import { v4 as uuidv4 } from 'uuid'
import { CognitoIdentityClient } from '@aws-sdk/client-cognito-identity'
import { fromCognitoIdentityPool } from '@aws-sdk/credential-provider-cognito-identity'
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsCommand,
} from '@aws-sdk/client-s3'

const { VITE_POOL_ID, VITE_BUCKET_NAME, VITE_REGION, VITE_S3_REGION } =
  import.meta.env
const s3Region = VITE_S3_REGION as string
const region = VITE_REGION as string
const IdentityPoolId = VITE_POOL_ID as string
const s3BucketName = VITE_BUCKET_NAME as string

const cognitoClient = new CognitoIdentityClient({ region })

const s3Client = new S3Client({
  region: s3Region,
  credentials: fromCognitoIdentityPool({
    client: cognitoClient,
    identityPoolId: IdentityPoolId,
  }),
})

export const uploadCognitoImage = async (file: File) => {
  try {
    const isImage = file?.type?.includes('image/') && file?.type !== 'image/gif'
    const directoryName = isImage ? 'wp-content/uploads' : 'wp-content/temp'
    const fileName = `${directoryName}/${uuidv4()}-${file?.name}`

    const uploadParams = {
      Bucket: s3BucketName,
      Key: fileName,
      ContentType: file?.type,
      Body: file,
    }
    console.log({ uploadParams })
    const command = new PutObjectCommand(uploadParams)
    const data = await s3Client.send(command)
    console.log({ data })
    return {
      success: true,
      data: fileName,
      location: `https://${s3BucketName}.s3.${region}.amazonaws.com/${fileName}`,
    }
  } catch (error: any) {
    console.log({ error })
    return { success: false, message: error?.message }
  }
}

export const uploadCognitoScromFile = async (
  file: File,
  fileContent: any[]
) => {
  try {
    const isZip = file?.type.includes('zip')
    if (!isZip) throw new Error('Invalid file type. It should be zip')
    const directoryName = 'wp-content/ehs-scorm'
    const fileName = `${directoryName}/${uuidv4()}/`

    let data
    for (const fileData of fileContent) {
      const uploadParams = {
        Bucket: s3BucketName,
        Key: `${fileName}${fileData?.name}`,
        ContentType: fileData?.type,
        Body: fileData.content,
      }

      const command = new PutObjectCommand(uploadParams)
      data = await s3Client.send(command)
      console.log({ data })
    }

    return { success: true, data: fileName, location: fileName }
  } catch (error: any) {
    console.log({ error })
    return { success: false, message: error?.message }
  }
}

export const uploadCognitoFile = async (file: File, user_id: string) => {
  try {
    if (!file?.name || !file?.type)
      throw new Error('file data is inappropriate.')
    if (!user_id) throw new Error('User Id not found.')

    const directoryName = `wp-content/files/${user_id}`
    const fileName = `${directoryName}/${uuidv4()}-${file.name}`
    const uploadParams = {
      Bucket: s3BucketName,
      Key: `${fileName}`,
      ContentType: file.type,
      Body: file,
    }

    const command = new PutObjectCommand(uploadParams)
    const data = await s3Client.send(command)
    console.log({ data })

    return {
      success: true,
      data: fileName,
      location: `https://${s3BucketName}.s3.${region}.amazonaws.com/${fileName}`,
    }
  } catch (error: any) {
    console.log({ error })
    return { success: false, message: error?.message }
  }
}

export const uploadCognitoFile1 = async (
  file: File,
  dirPath: string,
  user_id: string
) => {
  try {
    if (!file?.name || !file?.type)
      throw new Error('file data is inappropriate.')
    if (!user_id) throw new Error('User Id not found.')

    const directoryName = `wp-content/files/${dirPath}/${user_id}`
    const fileName = `${directoryName}/${uuidv4()}-${file.name}`
    const uploadParams = {
      Bucket: s3BucketName,
      Key: `${fileName}`,
      ContentType: file.type,
      Body: file,
    }

    const command = new PutObjectCommand(uploadParams)
    const data = await s3Client.send(command)
    console.log({ data })

    return {
      success: true,
      data: fileName,
      location: `https://${s3BucketName}.s3.${region}.amazonaws.com/${fileName}`,
    }
  } catch (error: any) {
    console.log({ error })
    return { success: false, message: error?.message }
  }
}

export const deleteFile = async (fileUrl: string) => {
  try {
    const url = fileUrl.includes('wp-content/')
      ? fileUrl.substring(fileUrl.indexOf('/wp-content/'))
      : null
    if (!url) throw new Error('Provided URL is invalid.')

    const deleteParams = {
      Bucket: s3BucketName,
      Key: url, // Adjust the path as necessary
    }

    const command = new DeleteObjectCommand(deleteParams)
    await s3Client.send(command)

    return { success: true, message: 'Image deleted successfully' }
  } catch (error: any) {
    console.error({ error })
    return { success: false, message: error?.message }
  }
}

export const deleteDirectory = async (directoryPath: string) => {
  try {
    const listParams = {
      Bucket: s3BucketName,
      Prefix: directoryPath, // Specify the directory path
    }

    const listCommand = new ListObjectsCommand(listParams)
    const data = await s3Client.send(listCommand)

    if (data.Contents && data.Contents.length > 0) {
      // Loop through each object and delete it
      for (const object of data.Contents) {
        const deleteParams = {
          Bucket: s3BucketName,
          Key: object.Key!, // Use the Key of the object to delete
        }

        const deleteCommand = new DeleteObjectCommand(deleteParams)
        await s3Client.send(deleteCommand)
      }
    }

    return { success: true, message: 'Directory deleted successfully' }
  } catch (error: any) {
    console.log({ error })
    return { success: false, message: error?.message }
  }
}
