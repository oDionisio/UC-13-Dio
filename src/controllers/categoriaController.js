const categoriaModel = require('../models/categoriaModel');

const categoriaController = {
    criar: async (req, res) => {
        try {
            const { codigo, descricao } = req.body;
            if (!codigo || !descricao) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'Todos os campos (codigo, descricao) são obrigatórios!'
                });
            }

            const codigoNumerico = Number(codigo);
            if (Number.isNaN(codigoNumerico)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'O campo codigo deve ser numérico!'
                });
            }

            const categoria = await categoriaModel.create({
                data: {
                    codigo: codigoNumerico,
                    descricao: String(descricao).toUpperCase()
                }
            });

            return res.status(201).json({
                sucesso: true,
                mensagem: 'Categoria criada com sucesso',
                categoria: categoria
            });
        } catch (error) {
            if (error.code === 'P2002') {
                return res.status(409).json({
                    sucesso: false,
                    mensagem: 'Já existe uma categoria com este código!'
                });
            }
            return res.status(500).json({
                sucesso: false,
                erro: error.message
            });
        }
    },
    listar: async (req, res) => {
        try {
            const categorias = await categoriaModel.findMany({ include: { produtos: true } });
            return res.status(200).json({
                sucesso: true,
                mensagem: 'Categorias listadas com sucesso',
                total: categorias.length,
                categorias: categorias
            });
        } catch (error) {
            return res.status(500).json({
                sucesso: false,
                erro: error.message
            });
        }
    },
    listarId : async (req, res) => {
        try {
            const id = Number(req.params.id);
            const categoria = await categoriaModel.findUnique({
                where: { id: id },
                include: { produtos: true }
            });
            if (!categoria) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Categoria não encontrada!'
                });
            }
            return res.status(200).json({
                sucesso: true,
                mensagem: 'Categoria encontrada com sucesso',
                categoria: categoria
            });
        } catch (error) {
            return res.status(500).json({
                sucesso: false,
                erro: error.message
            });
        }
    },
    atualizar: async (req, res) => {
        try {
            const id = Number(req.params.id);
            const { codigo, descricao } = req.body;

            if (Number.isNaN(id)) {
                return res.status(40).json({
                    sucesso: false,
                    mensagem: 'O id informado deve ser numérico!'
                });
            }

            if (codigo === undefined && !descricao) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'Informe codigo e/ou descricao para atualizar!'
                });
            }

            const data = {};
            if (codigo !== undefined) {
                const codigoNumerico = Number(codigo);
                if (Number.isNaN(codigoNumerico)) {
                    return res.status(400).json({
                        sucesso: false,
                        mensagem: 'O campo codigo deve ser numérico!'
                    });
                }
                data.codigo = codigoNumerico;
            }
            if (descricao) data.descricao = String(descricao).toUpperCase();

            const categoriaAtualizada = await categoriaModel.update({
                where: { id: id },
                data: data
            });

            return res.status(200).json({
                sucesso: true,
                mensagem: 'Categoria atualizada com sucesso!',
                categoria: categoriaAtualizada
            });
        } catch (error) {
            if (error.code === 'P2025') {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Categoria não encontrada!'
                });
            }
            if (error.code === 'P2002') {
                return res.status(409).json({
                    sucesso: false,
                    mensagem: 'Já existe uma categoria com este código!'
                });
            }
            return res.status(500).json({
                sucesso: false,
                erro: error.message
            });
        }
    },
    excluir: async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (Number.isNaN(id)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'O id informado deve ser numérico!'
                });
            }

            await categoriaModel.delete({
                where: { id: id }
            });

            return res.status(200).json({
                sucesso: true,
                mensagem: 'Categoria excluída com sucesso!'
            });
        } catch (error) {
            if (error.code === 'P2003') {
                return res.status(409).json({
                    sucesso: false,
                    mensagem: 'Não é possível excluir: existem produtos vinculados a esta categoria!'
                });
            }
            if (error.code === 'P2025') {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Categoria não encontrada!'
                });
            }
            return res.status(500).json({
                sucesso: false,
                erro: error.message
            });
        }
    },
    ListarPorCodigo : async (req, res) => {
        try {
            const codigo = Number(req.params.codigo);
            if (Number.isNaN(codigo)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'O código informado deve ser numérico!'
                });
            }

            const categoria = await categoriaModel.findUnique({
                where: { codigo: codigo },
                include: { produtos: true }
            });

            if (!categoria) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Categoria não encontrada!'
                });
            }
        } catch (error) {
            return res.status(500).json({
                sucesso: false,
                erro: error.message
            });
        }
    },
    ListarPorNome : async (req, res) => {
        try {
            const descricao = req.params.descricao.toUpperCase();
            const categorias = await categoriaModel.findMany({
                where: { descricao: { contains: descricao } },
                include: { produtos: true }
            });

            if (categorias.length === 0) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Nenhuma categoria encontrada com a descrição informada!'
                });
            }
            return res.status(200).json({
                sucesso: true,
                categorias: categorias
            });
        } catch (error) {
            return res.status(500).json({
                sucesso: false,
                erro: error.message
            });
        }
    },
    listarPorCategoria: async (req, res) => {
        try {
            const descricao = req.params.descricao.toUpperCase();
            const categorias = await categoriaModel.findMany({
                where: { descricao: { contains: descricao } },
                include: { produtos: true }
            });

            if (categorias.length === 0) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Nenhuma categoria encontrada com a descrição informada!'
                });
            }

            return res.status(200).json({
                sucesso: true,
                categorias: categorias
            });
        } catch (error) {
            return res.status(500).json({
                sucesso: false,
                erro: error.message
            });
        }
    }

};

module.exports = categoriaController;
